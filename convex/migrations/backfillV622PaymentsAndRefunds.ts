import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalAction, internalMutation, internalQuery } from "../_generated/server";
import { aggregateVerifiedRefundsForPayment } from "../refunds";

const STRIPE_API_ORIGIN = ["https://", "api.", "stripe.com"].join("");

function convertUsdCentsToMicroUsdExact(amountCents: unknown): number | null {
  if (typeof amountCents !== "number" || !Number.isSafeInteger(amountCents) || amountCents <= 0) {
    return null;
  }
  if (amountCents > Math.floor(Number.MAX_SAFE_INTEGER / 10_000)) {
    return null;
  }
  return amountCents * 10_000;
}

export const listUnverifiedPaymentsBatch = internalQuery({
  args: { limit: v.number() },
  handler: async (ctx, args) => {
    const cap = Math.min(25, Math.max(1, Math.floor(args.limit)));
    const unknownStatusRows = await ctx.db
      .query("verifiedPaymentEvents")
      .withIndex("by_captureStatus", (q) => q.eq("captureStatus", "unknown"))
      .take(cap);

    if (unknownStatusRows.length >= cap) {
      return unknownStatusRows.filter((p) => p.provider === "stripe");
    }

    const legacyUndefinedRows = await ctx.db
      .query("verifiedPaymentEvents")
      .withIndex("by_captureStatus", (q) => q.eq("captureStatus", undefined))
      .take(cap - unknownStatusRows.length);

    return [...unknownStatusRows, ...legacyUndefinedRows].filter((p) => p.provider === "stripe");
  },
});

export const quarantineUnverifiedLegacyRefundsBatch = internalMutation({
  args: { limit: v.number() },
  handler: async (ctx, args) => {
    const cap = Math.min(50, Math.max(1, Math.floor(args.limit)));
    const unverifiedStatusRows = await ctx.db
      .query("paymentRefunds")
      .withIndex("by_status", (q) => q.eq("status", undefined))
      .take(cap);

    let quarantinedCount = 0;
    const unresolvedReport: Array<{ refundRecordId: string; providerRefundId: string; code: string }> = [];

    for (const r of unverifiedStatusRows) {
      await ctx.db.patch(r._id, {
        idempotencyKey: r.idempotencyKey ?? `${r.provider}:${r.providerRefundId}`,
        status: "reconciliation_required",
        internalAdjustmentStatus: "reconciliation_required",
        errorCode: "ERR_LEGACY_REFUND_UNVERIFIED_STATUS",
        updatedAt: Date.now(),
      });
      quarantinedCount += 1;
      unresolvedReport.push({
        refundRecordId: String(r._id),
        providerRefundId: r.providerRefundId,
        code: "ERR_LEGACY_REFUND_UNVERIFIED_STATUS",
      });
    }

    return { inspected: unverifiedStatusRows.length, quarantinedCount, unresolvedReport };
  },
});

export const applyStripeVerifiedPaymentCapture = internalMutation({
  args: {
    paymentRecordId: v.id("verifiedPaymentEvents"),
    retrievedPaymentIntentId: v.string(),
    stripeStatus: v.string(),
    stripeCustomerId: v.optional(v.string()),
    hasUnsupportedConnectContext: v.boolean(),
    stripeAmountReceivedCents: v.number(),
    stripeCurrency: v.string(),
    stripeLivemode: v.boolean(),
  },
  handler: async (ctx, args) => {
    const payment = await ctx.db.get(args.paymentRecordId);
    if (!payment) return { outcome: "missing_record" as const };

    if (payment.captureStatus === "captured" || payment.captureStatus === "disputed" || payment.captureStatus === "voided") {
      return { outcome: "skipped_already_verified" as const };
    }

    const now = Date.now();
    if (args.retrievedPaymentIntentId !== payment.paymentIntentId) {
      await ctx.db.patch(payment._id, { captureStatus: "unknown", refundStatus: "reconciliation_required" });
      return { outcome: "reconciliation_required" as const, code: "ERR_BACKFILL_PI_ID_MISMATCH" };
    }
    if (args.hasUnsupportedConnectContext || payment.stripeConnectedAccountId) {
      await ctx.db.patch(payment._id, { captureStatus: "unknown", refundStatus: "reconciliation_required" });
      return { outcome: "reconciliation_required" as const, code: "ERR_UNSUPPORTED_STRIPE_CONNECT" };
    }

    const convertedMicroUsd = convertUsdCentsToMicroUsdExact(args.stripeAmountReceivedCents);
    if (
      args.stripeStatus !== "succeeded" ||
      convertedMicroUsd === null ||
      convertedMicroUsd !== payment.amountMicroUsd ||
      args.stripeCurrency.trim().toLowerCase() !== payment.currency.toLowerCase() ||
      args.stripeLivemode !== payment.livemode
    ) {
      await ctx.db.patch(payment._id, { captureStatus: "unknown", refundStatus: "reconciliation_required" });
      return { outcome: "reconciliation_required" as const, code: "ERR_BACKFILL_CAPTURE_EVIDENCE_MISMATCH" };
    }

    if (!args.stripeCustomerId || (payment.stripeCustomerId && payment.stripeCustomerId !== args.stripeCustomerId)) {
      await ctx.db.patch(payment._id, { captureStatus: "unknown", refundStatus: "reconciliation_required" });
      return { outcome: "reconciliation_required" as const, code: "ERR_BACKFILL_CUSTOMER_MISMATCH" };
    }

    const account = await ctx.db
      .query("orgBillingAccounts")
      .withIndex("by_tenant", (q) => q.eq("tenantId", payment.tenantId))
      .first();

    if (!account || !account.stripeCustomerId || account.stripeCustomerId !== args.stripeCustomerId) {
      await ctx.db.patch(payment._id, { captureStatus: "unknown", refundStatus: "reconciliation_required" });
      return { outcome: "reconciliation_required" as const, code: "ERR_UNVERIFIED_TENANT_STRIPE_CUSTOMER" };
    }

    const underlyingRefunds = await ctx.db
      .query("paymentRefunds")
      .withIndex("by_provider_payment_intent", (q) =>
        q.eq("provider", payment.provider).eq("paymentIntentId", payment.paymentIntentId)
      )
      .collect();

    const agg = aggregateVerifiedRefundsForPayment({
      refunds: underlyingRefunds,
      expectedProvider: payment.provider,
      expectedPaymentIntentId: payment.paymentIntentId,
      expectedTenantId: payment.tenantId,
      expectedCurrency: payment.currency,
    });
    if (!agg.ok || (payment.totalRefundedMicroUsd !== undefined && payment.totalRefundedMicroUsd !== agg.ledgerRefundSumMicroUsd)) {
      await ctx.db.patch(payment._id, { captureStatus: "unknown", refundStatus: "reconciliation_required" });
      return { outcome: "reconciliation_required" as const, code: agg.discrepancyCode ?? "ERR_PAYMENT_REFUND_AGGREGATE_MISMATCH" };
    }

    const reconciledRefundTotal = payment.totalRefundedMicroUsd ?? agg.ledgerRefundSumMicroUsd;
    const reconciledRefundStatus =
      reconciledRefundTotal === 0
        ? "none"
        : reconciledRefundTotal === payment.amountMicroUsd
        ? "fully_refunded"
        : reconciledRefundTotal < payment.amountMicroUsd
        ? "partially_refunded"
        : "reconciliation_required";

    await ctx.db.patch(payment._id, {
      captureStatus: reconciledRefundStatus === "reconciliation_required" ? "unknown" : "captured",
      captureVerifiedAt: reconciledRefundStatus === "reconciliation_required" ? undefined : now,
      stripeCustomerId: args.stripeCustomerId,
      totalRefundedMicroUsd: reconciledRefundTotal,
      refundStatus: reconciledRefundStatus,
    });

    return {
      outcome: reconciledRefundStatus === "reconciliation_required" ? ("reconciliation_required" as const) : ("verified_captured" as const),
    };
  },
});

export const runStripeVerifiedPaymentBackfill = internalAction({
  args: { batchSize: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(25, Math.max(1, args.batchSize ?? 15));

    const refundAudit = await ctx.runMutation(
      internal.migrations.backfillV622PaymentsAndRefunds.quarantineUnverifiedLegacyRefundsBatch,
      { limit: 50 }
    );

    const payments = await ctx.runQuery(
      internal.migrations.backfillV622PaymentsAndRefunds.listUnverifiedPaymentsBatch,
      { limit }
    );

    let verifiedCaptured = 0;
    let markedReconciliationRequired = 0;
    let skippedAlreadyVerified = 0;
    const failures: Array<{ paymentIntentId: string; code: string }> = [];

    for (const p of payments) {
      const secretKey = p.livemode ? process.env.STRIPE_LIVE_SECRET_KEY : process.env.STRIPE_TEST_SECRET_KEY;
      if (!secretKey) {
        failures.push({ paymentIntentId: p.paymentIntentId, code: "ERR_MISSING_STRIPE_KEY_FOR_MODE" });
        continue;
      }

      try {
        const url = new URL(`/v1/payment_intents/${encodeURIComponent(p.paymentIntentId)}`, STRIPE_API_ORIGIN).toString();
        const res = await fetch(url, {
          headers: { Authorization: `Bearer ${secretKey}` },
          signal: AbortSignal.timeout(10_000),
        });
        if (!res.ok) {
          failures.push({ paymentIntentId: p.paymentIntentId, code: `ERR_STRIPE_HTTP_${res.status}` });
          continue;
        }

        const pi: any = await res.json();
        const retrievedPiId = typeof pi?.id === "string" ? pi.id.trim() : "";
        const customerId =
          typeof pi?.customer === "string"
            ? pi.customer.trim()
            : typeof pi?.customer?.id === "string"
            ? pi.customer.id.trim()
            : undefined;
        const hasUnsupportedConnectContext = Boolean(
          pi?.on_behalf_of || pi?.transfer_data?.destination || pi?.application || pi?.application_fee_amount
        );

        const resOutcome = await ctx.runMutation(
          internal.migrations.backfillV622PaymentsAndRefunds.applyStripeVerifiedPaymentCapture,
          {
            paymentRecordId: p._id,
            retrievedPaymentIntentId: retrievedPiId,
            stripeStatus: String(pi?.status || "unknown"),
            stripeCustomerId: customerId,
            hasUnsupportedConnectContext,
            stripeAmountReceivedCents: Number(pi?.amount_received ?? 0),
            stripeCurrency: String(pi?.currency || ""),
            stripeLivemode: Boolean(pi?.livemode),
          }
        );

        if (resOutcome.outcome === "verified_captured") verifiedCaptured += 1;
        else if (resOutcome.outcome === "reconciliation_required") {
          markedReconciliationRequired += 1;
          failures.push({ paymentIntentId: p.paymentIntentId, code: resOutcome.code ?? "ERR_RECONCILIATION_REQUIRED" });
        } else if (resOutcome.outcome === "skipped_already_verified") {
          skippedAlreadyVerified += 1;
        }
      } catch {
        failures.push({ paymentIntentId: p.paymentIntentId, code: "ERR_STRIPE_FETCH_FAILED" });
      }
    }

    return {
      legacyRefundsQuarantined: refundAudit.quarantinedCount,
      legacyRefundUnresolvedReport: refundAudit.unresolvedReport,
      paymentsInspected: payments.length,
      verifiedCaptured,
      markedReconciliationRequired,
      skippedAlreadyVerified,
      failures,
    };
  },
});
