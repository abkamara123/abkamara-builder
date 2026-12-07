import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  assertGatewaySecret,
  assertNonNegativeInt,
  assertPositiveInt,
  getUniqueSingle,
  microToUsdDisplay,
} from "./usageLedger";

export type RefundLifecycleStatus =
  | "received"
  | "verified"
  | "pending"
  | "processing"
  | "succeeded"
  | "failed"
  | "reconciliation_required"
  | "rejected";

const TERMINAL_REFUND_STATES = new Set<RefundLifecycleStatus>(["succeeded", "failed", "rejected"]);
const CAP_CONSUMING_REFUND_STATUSES = new Set(["succeeded", "pending", "processing"]);
const TERMINAL_NON_CAP_REFUND_STATUSES = new Set(["failed", "rejected"]);

const ALLOWED_REFUND_TRANSITIONS: Record<RefundLifecycleStatus, ReadonlyArray<RefundLifecycleStatus>> = {
  received: ["verified", "pending", "processing", "succeeded", "failed", "reconciliation_required", "rejected"],
  verified: ["pending", "processing", "succeeded", "failed", "reconciliation_required", "rejected"],
  pending: ["processing", "succeeded", "failed", "reconciliation_required", "rejected"],
  processing: ["succeeded", "failed", "reconciliation_required", "rejected"],
  reconciliation_required: ["verified", "pending", "processing", "succeeded", "failed", "rejected"],
  succeeded: [],
  failed: [],
  rejected: [],
};

function canTransitionRefund(current: RefundLifecycleStatus, next: RefundLifecycleStatus): boolean {
  if (current === next) return true;
  return ALLOWED_REFUND_TRANSITIONS[current].includes(next);
}

function isSafePositiveInt(val: unknown): val is number {
  return typeof val === "number" && Number.isSafeInteger(val) && val > 0;
}

function isSafeNonNegativeInt(val: unknown): val is number {
  return typeof val === "number" && Number.isSafeInteger(val) && val >= 0;
}

export function aggregateVerifiedRefundsForPayment(params: {
  refunds: any[];
  expectedProvider: string;
  expectedPaymentIntentId: string;
  expectedTenantId: string;
  expectedCurrency: string;
}): { ok: boolean; ledgerRefundSumMicroUsd: number; discrepancyCode?: string } {
  let sum = 0;
  const seenRefundIds = new Set<string>();

  for (const r of params.refunds) {
    if (r.provider !== params.expectedProvider || r.paymentIntentId !== params.expectedPaymentIntentId) {
      return { ok: false, ledgerRefundSumMicroUsd: 0, discrepancyCode: "ERR_REFUND_INDEX_RECORD_MISMATCH" };
    }
    if (typeof r.providerRefundId !== "string" || r.providerRefundId.length === 0) {
      return { ok: false, ledgerRefundSumMicroUsd: 0, discrepancyCode: "ERR_MISSING_REFUND_ID" };
    }
    if (seenRefundIds.has(r.providerRefundId)) {
      return { ok: false, ledgerRefundSumMicroUsd: 0, discrepancyCode: "ERR_DUPLICATE_REFUND_IDENTITY_IN_LEDGER" };
    }
    seenRefundIds.add(r.providerRefundId);

    if (r.tenantId !== params.expectedTenantId) {
      return { ok: false, ledgerRefundSumMicroUsd: 0, discrepancyCode: "ERR_REFUND_TENANT_CONFLICT" };
    }
    if (typeof r.currency !== "string" || r.currency.trim().toLowerCase() !== params.expectedCurrency.toLowerCase()) {
      return { ok: false, ledgerRefundSumMicroUsd: 0, discrepancyCode: "ERR_REFUND_CURRENCY_CONFLICT" };
    }
    if (typeof r.status !== "string" || r.status.length === 0) {
      return { ok: false, ledgerRefundSumMicroUsd: 0, discrepancyCode: "ERR_MISSING_REFUND_STATUS" };
    }
    if (TERMINAL_NON_CAP_REFUND_STATUSES.has(r.status)) {
      if ((r.walletDebitedMicroUsd ?? 0) !== 0 || (r.outstandingReceivableMicroUsd ?? 0) !== 0 || (r.externalCashRefundedMicroUsd ?? 0) !== 0) {
        return { ok: false, ledgerRefundSumMicroUsd: 0, discrepancyCode: "ERR_FAILED_REFUND_INCONSISTENT_FINANCIALS" };
      }
      continue;
    }
    if (!CAP_CONSUMING_REFUND_STATUSES.has(r.status)) {
      return { ok: false, ledgerRefundSumMicroUsd: 0, discrepancyCode: `ERR_BLOCKING_REFUND_STATUS_${r.status.toUpperCase()}` };
    }
    if (!isSafePositiveInt(r.amountMicroUsd) || sum > Number.MAX_SAFE_INTEGER - r.amountMicroUsd) {
      return { ok: false, ledgerRefundSumMicroUsd: 0, discrepancyCode: "ERR_MALFORMED_OR_OVERFLOW_REFUND" };
    }
    sum += r.amountMicroUsd;
  }

  return { ok: true, ledgerRefundSumMicroUsd: sum };
}

export const recordRefundConflict = mutation({
  args: {
    gatewaySecret: v.string(),
    tenantId: v.string(),
    category: v.string(),
    referenceId: v.string(),
    errorCode: v.string(),
    metadataSummary: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    assertGatewaySecret(args.gatewaySecret);
    const id = await ctx.db.insert("securityConflictLogs", {
      tenantId: args.tenantId.slice(0, 128),
      category: args.category.slice(0, 64),
      referenceId: args.referenceId.slice(0, 128),
      errorCode: args.errorCode.slice(0, 64),
      metadataSummary: args.metadataSummary?.slice(0, 240),
      timestamp: Date.now(),
    });
    return { conflictLogId: id };
  },
});

export const claimStripeWebhookEvent = mutation({
  args: {
    gatewaySecret: v.string(),
    providerEventId: v.string(),
    eventType: v.string(),
    livemode: v.boolean(),
    leaseOwner: v.string(),
  },
  handler: async (ctx, args) => {
    assertGatewaySecret(args.gatewaySecret);
    const now = Date.now();
    const existing = await ctx.db
      .query("stripeWebhookEvents")
      .withIndex("by_provider_event", (q) => q.eq("provider", "stripe").eq("providerEventId", args.providerEventId))
      .first();

    if (existing) {
      if (existing.eventType !== args.eventType || existing.livemode !== args.livemode) {
        return { status: "conflict" as const };
      }
      if (existing.status === "processed") return { status: "already_processed" as const };
      if (existing.status === "processing" && existing.leaseExpiresAt > now) return { status: "in_flight" as const };
      await ctx.db.patch(existing._id, {
        status: "processing",
        leaseOwner: args.leaseOwner,
        leaseExpiresAt: now + 30_000,
        updatedAt: now,
      });
      return { status: "claimed" as const, recordId: existing._id };
    }

    const recordId = await ctx.db.insert("stripeWebhookEvents", {
      provider: "stripe",
      providerEventId: args.providerEventId,
      eventType: args.eventType,
      livemode: args.livemode,
      status: "processing",
      leaseOwner: args.leaseOwner,
      leaseExpiresAt: now + 30_000,
      createdAt: now,
      updatedAt: now,
    });
    return { status: "claimed" as const, recordId };
  },
});

export const finalizeStripeWebhookEvent = mutation({
  args: {
    gatewaySecret: v.string(),
    providerEventId: v.string(),
    leaseOwner: v.string(),
    finalStatus: v.union(v.literal("processed"), v.literal("reconciliation_required"), v.literal("failed")),
    errorCode: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    assertGatewaySecret(args.gatewaySecret);
    const now = Date.now();
    const existing = await ctx.db
      .query("stripeWebhookEvents")
      .withIndex("by_provider_event", (q) => q.eq("provider", "stripe").eq("providerEventId", args.providerEventId))
      .first();

    if (!existing) throw new Error("Webhook event record missing");
    if (existing.status === "processed") return { updated: false, alreadyProcessed: true };
    if (existing.leaseOwner !== args.leaseOwner) throw new Error("Lost webhook event lease ownership");

    await ctx.db.patch(existing._id, {
      status: args.finalStatus,
      leaseOwner: undefined,
      leaseExpiresAt: 0,
      errorCode: args.errorCode,
      updatedAt: now,
    });
    return { updated: true };
  },
});

export const getVerifiedPaymentForRefundCheck = query({
  args: {
    gatewaySecret: v.string(),
    provider: v.string(),
    paymentIntentId: v.string(),
  },
  handler: async (ctx, args) => {
    assertGatewaySecret(args.gatewaySecret);
    const paymentRows = await ctx.db
      .query("verifiedPaymentEvents")
      .withIndex("by_provider_intent", (q) => q.eq("provider", args.provider).eq("paymentIntentId", args.paymentIntentId))
      .collect();
    const payment = await getUniqueSingle(paymentRows, `verifiedPayment(${args.provider}:${args.paymentIntentId})`);
    if (!payment) return null;

    const accountRows = await ctx.db
      .query("orgBillingAccounts")
      .withIndex("by_tenant", (q) => q.eq("tenantId", payment.tenantId))
      .collect();
    const account = await getUniqueSingle(accountRows, `orgBillingAccount(${payment.tenantId})`);

    const underlyingRefunds = await ctx.db
      .query("paymentRefunds")
      .withIndex("by_provider_payment_intent", (q) =>
        q.eq("provider", args.provider).eq("paymentIntentId", payment.paymentIntentId)
      )
      .collect();

    const aggResult = aggregateVerifiedRefundsForPayment({
      refunds: underlyingRefunds,
      expectedProvider: args.provider,
      expectedPaymentIntentId: payment.paymentIntentId,
      expectedTenantId: payment.tenantId,
      expectedCurrency: payment.currency,
    });

    let aggregateDiscrepancy = !aggResult.ok;
    let discrepancyCode = aggResult.discrepancyCode ?? null;
    const computedLedgerSumMicroUsd = aggResult.ledgerRefundSumMicroUsd;
    const storedAggregateMicroUsd = payment.totalRefundedMicroUsd ?? null;

    if (!aggregateDiscrepancy) {
      if (storedAggregateMicroUsd === null) {
        if (computedLedgerSumMicroUsd > 0) {
          aggregateDiscrepancy = true;
          discrepancyCode = "ERR_MISSING_STORED_REFUND_AGGREGATE";
        }
      } else if (!isSafeNonNegativeInt(storedAggregateMicroUsd) || storedAggregateMicroUsd !== computedLedgerSumMicroUsd) {
        aggregateDiscrepancy = true;
        discrepancyCode = "ERR_PAYMENT_REFUND_AGGREGATE_MISMATCH";
      }
    }

    return {
      paymentId: payment._id,
      provider: payment.provider,
      tenantId: payment.tenantId,
      paymentIntentId: payment.paymentIntentId,
      checkoutSessionId: payment.checkoutSessionId,
      paymentStripeCustomerId: payment.stripeCustomerId ?? null,
      paymentStripeConnectedAccountId: payment.stripeConnectedAccountId ?? null,
      tenantStripeCustomerId: account?.stripeCustomerId ?? null,
      captureStatus: payment.captureStatus ?? "unknown",
      amountMicroUsd: payment.amountMicroUsd,
      totalRefundedMicroUsd: computedLedgerSumMicroUsd,
      storedAggregateMicroUsd,
      computedLedgerSumMicroUsd,
      aggregateDiscrepancy,
      discrepancyCode,
      refundStatus: payment.refundStatus ?? "none",
      currency: payment.currency.toLowerCase(),
      livemode: payment.livemode,
      hasBillingAccount: account !== null,
      billingAccountId: account?._id ?? null,
    };
  },
});

export const applyVerifiedRefundWebhook = mutation({
  args: {
    gatewaySecret: v.string(),
    provider: v.string(),
    providerEventId: v.string(),
    providerEventCreatedAt: v.number(),
    providerRefundId: v.string(),
    paymentIntentId: v.string(),
    expectedTenantId: v.optional(v.string()),
    currency: v.string(),
    amountMicroUsd: v.number(),
    providerRefundStatus: v.union(
      v.literal("pending"),
      v.literal("processing"),
      v.literal("succeeded"),
      v.literal("failed"),
      v.literal("canceled")
    ),
    livemode: v.boolean(),
    reasonCode: v.string(),
  },
  handler: async (ctx, args) => {
    assertGatewaySecret(args.gatewaySecret);
    const refundMicro = assertPositiveInt(args.amountMicroUsd, "amountMicroUsd");
    const eventCreatedAt = assertNonNegativeInt(args.providerEventCreatedAt, "providerEventCreatedAt");
    const normalizedCurrency = args.currency.trim().toLowerCase();
    const idempotencyKey = `${args.provider}:${args.providerRefundId}`;
    const now = Date.now();

    if (normalizedCurrency !== "usd") {
      return { outcome: "rejected" as const, errorCode: "ERR_UNSUPPORTED_REFUND_CURRENCY" };
    }

    const existingByEvent = await ctx.db
      .query("paymentRefunds")
      .withIndex("by_provider_event", (q) => q.eq("provider", args.provider).eq("providerEventId", args.providerEventId))
      .first();

    if (existingByEvent) {
      const sameAttributes =
        existingByEvent.providerRefundId === args.providerRefundId &&
        existingByEvent.paymentIntentId === args.paymentIntentId &&
        existingByEvent.amountMicroUsd === refundMicro &&
        (existingByEvent.currency ?? "usd") === normalizedCurrency;

      if (!sameAttributes) {
        return {
          outcome: "conflict" as const,
          errorCode: "ERR_REFUND_EVENT_REPLAY_CONFLICT",
          tenantId: existingByEvent.tenantId,
          referenceId: args.providerEventId,
        };
      }
      return {
        outcome: "idempotent_duplicate" as const,
        refundRecordId: existingByEvent._id,
        status: existingByEvent.status ?? "succeeded",
      };
    }

    const paymentRows = await ctx.db
      .query("verifiedPaymentEvents")
      .withIndex("by_provider_intent", (q) => q.eq("provider", args.provider).eq("paymentIntentId", args.paymentIntentId))
      .collect();
    const payment = await getUniqueSingle(paymentRows, `verifiedPayment(${args.provider}:${args.paymentIntentId})`);

    const existingRefundRows = await ctx.db
      .query("paymentRefunds")
      .withIndex("by_provider_refund", (q) => q.eq("provider", args.provider).eq("providerRefundId", args.providerRefundId))
      .collect();
    const existingRefund = await getUniqueSingle(existingRefundRows, `paymentRefund(${args.provider}:${args.providerRefundId})`);

    if (!payment) {
      if (!existingRefund) {
        const recId = await ctx.db.insert("paymentRefunds", {
          idempotencyKey,
          provider: args.provider,
          providerRefundId: args.providerRefundId,
          providerEventId: args.providerEventId,
          providerEventCreatedAt: eventCreatedAt,
          paymentIntentId: args.paymentIntentId,
          tenantId: "unresolved_payment_owner",
          currency: normalizedCurrency,
          amountMicroUsd: refundMicro,
          walletDebitedMicroUsd: 0,
          outstandingReceivableMicroUsd: 0,
          alreadyConsumedMicroUsd: 0,
          externalCashRefundedMicroUsd: 0,
          status: "reconciliation_required",
          internalAdjustmentStatus: "reconciliation_required",
          errorCode: "ERR_ORIGINAL_PAYMENT_NOT_FOUND",
          processedAt: now,
          updatedAt: now,
        });
        return { outcome: "reconciliation_required" as const, refundRecordId: recId, errorCode: "ERR_ORIGINAL_PAYMENT_NOT_FOUND" };
      }
      return { outcome: "reconciliation_required" as const, refundRecordId: existingRefund._id, errorCode: "ERR_ORIGINAL_PAYMENT_NOT_FOUND" };
    }

    if (payment.stripeConnectedAccountId) {
      return { outcome: "conflict" as const, errorCode: "ERR_UNSUPPORTED_STRIPE_CONNECT", tenantId: payment.tenantId, referenceId: args.providerRefundId };
    }
    if ((payment.captureStatus ?? "unknown") !== "captured") {
      return { outcome: "reconciliation_required" as const, errorCode: "ERR_PAYMENT_CAPTURE_NOT_VERIFIED" };
    }
    if (payment.livemode !== args.livemode || payment.currency.toLowerCase() !== normalizedCurrency) {
      return { outcome: "conflict" as const, errorCode: "ERR_REFUND_PAYMENT_MISMATCH", tenantId: payment.tenantId, referenceId: args.providerRefundId };
    }
    if (args.expectedTenantId && args.expectedTenantId !== payment.tenantId) {
      return { outcome: "conflict" as const, errorCode: "ERR_REFUND_TENANT_MISMATCH", tenantId: payment.tenantId, referenceId: args.providerRefundId };
    }

    const accountRows = await ctx.db
      .query("orgBillingAccounts")
      .withIndex("by_tenant", (q) => q.eq("tenantId", payment.tenantId))
      .collect();
    const account = await getUniqueSingle(accountRows, `orgBillingAccount(${payment.tenantId})`);

    if (!account || !payment.stripeCustomerId || !account.stripeCustomerId) {
      return { outcome: "reconciliation_required" as const, errorCode: "ERR_MISSING_CUSTOMER_OWNERSHIP_BINDING" };
    }
    if (payment.stripeCustomerId !== account.stripeCustomerId) {
      return { outcome: "conflict" as const, errorCode: "ERR_REFUND_CUSTOMER_OWNERSHIP_MISMATCH", tenantId: payment.tenantId, referenceId: args.providerRefundId };
    }

    const underlyingRefunds = await ctx.db
      .query("paymentRefunds")
      .withIndex("by_provider_payment_intent", (q) =>
        q.eq("provider", args.provider).eq("paymentIntentId", payment.paymentIntentId)
      )
      .collect();

    const aggCheck = aggregateVerifiedRefundsForPayment({
      refunds: underlyingRefunds,
      expectedProvider: args.provider,
      expectedPaymentIntentId: payment.paymentIntentId,
      expectedTenantId: payment.tenantId,
      expectedCurrency: payment.currency,
    });
    if (!aggCheck.ok) {
      return { outcome: "reconciliation_required" as const, errorCode: aggCheck.discrepancyCode ?? "ERR_REFUND_LEDGER_DISCREPANCY" };
    }
    if (payment.totalRefundedMicroUsd !== undefined && payment.totalRefundedMicroUsd !== aggCheck.ledgerRefundSumMicroUsd) {
      return { outcome: "reconciliation_required" as const, errorCode: "ERR_PAYMENT_REFUND_AGGREGATE_MISMATCH" };
    }

    const mappedNextStatus: RefundLifecycleStatus =
      args.providerRefundStatus === "succeeded"
        ? "succeeded"
        : args.providerRefundStatus === "failed" || args.providerRefundStatus === "canceled"
        ? "failed"
        : args.providerRefundStatus === "processing"
        ? "processing"
        : "pending";

    if (existingRefund) {
      if (
        existingRefund.paymentIntentId !== payment.paymentIntentId ||
        existingRefund.tenantId !== payment.tenantId ||
        (existingRefund.currency ?? "usd") !== normalizedCurrency ||
        existingRefund.amountMicroUsd !== refundMicro
      ) {
        return { outcome: "conflict" as const, errorCode: "ERR_REFUND_ID_ATTRIBUTE_CONFLICT", tenantId: payment.tenantId, referenceId: args.providerRefundId };
      }
      const currentStatus = (existingRefund.status ?? "reconciliation_required") as RefundLifecycleStatus;
      if (currentStatus === mappedNextStatus) {
        return { outcome: "idempotent_duplicate" as const, refundRecordId: existingRefund._id, status: currentStatus };
      }
      if (TERMINAL_REFUND_STATES.has(currentStatus) || !canTransitionRefund(currentStatus, mappedNextStatus)) {
        return { outcome: "stale_transition_ignored" as const, refundRecordId: existingRefund._id, errorCode: "ERR_STALE_REFUND_STATE_TRANSITION" };
      }
      if (typeof existingRefund.providerEventCreatedAt === "number" && eventCreatedAt < existingRefund.providerEventCreatedAt) {
        return { outcome: "stale_transition_ignored" as const, refundRecordId: existingRefund._id, errorCode: "ERR_OUT_OF_ORDER_REFUND_EVENT" };
      }
    }

    const capturedAmountMicroUsd = assertPositiveInt(payment.amountMicroUsd, "payment.amountMicroUsd");
    const priorRefundedMicroUsd = aggCheck.ledgerRefundSumMicroUsd;
    const countsTowardCap = mappedNextStatus === "pending" || mappedNextStatus === "processing" || mappedNextStatus === "succeeded";
    const alreadyCounted = existingRefund !== null && (existingRefund.status === "pending" || existingRefund.status === "processing");
    const incrementalCap = countsTowardCap && !alreadyCounted ? refundMicro : 0;

    if (priorRefundedMicroUsd > Number.MAX_SAFE_INTEGER - incrementalCap || priorRefundedMicroUsd + incrementalCap > capturedAmountMicroUsd) {
      return { outcome: "conflict" as const, errorCode: "ERR_CUMULATIVE_REFUND_EXCEEDS_PAYMENT", tenantId: payment.tenantId, referenceId: args.providerRefundId };
    }

    const currentPrepaid = assertNonNegativeInt(account.prepaidBalanceMicroUsd, "account.prepaidBalanceMicroUsd");
    const currentReceivable = assertNonNegativeInt(account.outstandingRefundReceivableMicroUsd ?? 0, "account.outstandingRefundReceivableMicroUsd");

    if (mappedNextStatus !== "succeeded") {
      const nextTotalRefunded =
        mappedNextStatus === "failed" && alreadyCounted
          ? assertNonNegativeInt(priorRefundedMicroUsd - refundMicro, "nextTotalRefunded")
          : priorRefundedMicroUsd + incrementalCap;

      await ctx.db.patch(payment._id, {
        totalRefundedMicroUsd: nextTotalRefunded,
        refundStatus: nextTotalRefunded === 0 ? "none" : nextTotalRefunded === capturedAmountMicroUsd ? "fully_refunded" : "partially_refunded",
      });

      const nonTermFields = {
        providerEventId: args.providerEventId,
        providerEventCreatedAt: eventCreatedAt,
        status: mappedNextStatus,
        internalAdjustmentStatus: mappedNextStatus === "failed" ? ("no_wallet_impact" as const) : ("pending_external_settlement" as const),
        errorCode: args.reasonCode.slice(0, 64),
        updatedAt: now,
      };
      const refundRecordId = existingRefund
        ? (await ctx.db.patch(existingRefund._id, nonTermFields), existingRefund._id)
        : await ctx.db.insert("paymentRefunds", {
            idempotencyKey,
            provider: args.provider,
            providerRefundId: args.providerRefundId,
            paymentIntentId: payment.paymentIntentId,
            tenantId: payment.tenantId,
            currency: normalizedCurrency,
            amountMicroUsd: refundMicro,
            walletDebitedMicroUsd: 0,
            outstandingReceivableMicroUsd: 0,
            alreadyConsumedMicroUsd: 0,
            externalCashRefundedMicroUsd: 0,
            processedAt: now,
            ...nonTermFields,
          });
      return { outcome: "recorded_non_terminal" as const, refundRecordId, status: mappedNextStatus };
    }

    const walletDebitedMicroUsd = Math.min(currentPrepaid, refundMicro);
    const unrecoveredConsumedMicroUsd = assertNonNegativeInt(refundMicro - walletDebitedMicroUsd, "unrecoveredConsumedMicroUsd");
    const nextPrepaidBalanceMicroUsd = assertNonNegativeInt(currentPrepaid - walletDebitedMicroUsd, "nextPrepaidBalanceMicroUsd");
    const nextOutstandingReceivableMicroUsd = assertNonNegativeInt(currentReceivable + unrecoveredConsumedMicroUsd, "nextOutstandingReceivableMicroUsd");
    const nextTotalRefundedMicroUsd = assertNonNegativeInt(priorRefundedMicroUsd + incrementalCap, "nextTotalRefundedMicroUsd");

    await ctx.db.patch(payment._id, {
      totalRefundedMicroUsd: nextTotalRefundedMicroUsd,
      refundStatus: nextTotalRefundedMicroUsd === capturedAmountMicroUsd ? "fully_refunded" : "partially_refunded",
    });
    await ctx.db.patch(account._id, {
      prepaidBalanceMicroUsd: nextPrepaidBalanceMicroUsd,
      outstandingRefundReceivableMicroUsd: nextOutstandingReceivableMicroUsd,
      updatedAt: now,
    });

    const succeededFields = {
      providerEventId: args.providerEventId,
      providerEventCreatedAt: eventCreatedAt,
      walletDebitedMicroUsd,
      outstandingReceivableMicroUsd: unrecoveredConsumedMicroUsd,
      alreadyConsumedMicroUsd: unrecoveredConsumedMicroUsd,
      externalCashRefundedMicroUsd: refundMicro,
      status: "succeeded" as const,
      internalAdjustmentStatus: unrecoveredConsumedMicroUsd > 0 ? ("applied_with_receivable" as const) : ("applied" as const),
      errorCode: args.reasonCode.slice(0, 64),
      updatedAt: now,
    };
    const refundRecordId = existingRefund
      ? (await ctx.db.patch(existingRefund._id, succeededFields), existingRefund._id)
      : await ctx.db.insert("paymentRefunds", {
          idempotencyKey,
          provider: args.provider,
          providerRefundId: args.providerRefundId,
          paymentIntentId: payment.paymentIntentId,
          tenantId: payment.tenantId,
          currency: normalizedCurrency,
          amountMicroUsd: refundMicro,
          processedAt: now,
          ...succeededFields,
        });

    if (walletDebitedMicroUsd > 0) {
      await ctx.db.insert("walletTransactionLog", {
        tenantId: payment.tenantId,
        walletAccountId: account._id,
        requestId: args.providerRefundId,
        entryType: "prepaid_refund_debit",
        direction: "debit",
        currency: "usd",
        amountMicroUsd: walletDebitedMicroUsd,
        balanceAfterPrepaidMicroUsd: nextPrepaidBalanceMicroUsd,
        originalPaymentId: payment.paymentIntentId,
        providerRefundId: args.providerRefundId,
        internalRefundRecordId: refundRecordId,
        idempotencyKey,
        processingStatus: "completed",
        errorCode: args.reasonCode.slice(0, 64),
        note: `Verified refund wallet debit (${args.providerRefundId})`,
        createdAt: now,
      });
    }
    if (unrecoveredConsumedMicroUsd > 0) {
      await ctx.db.insert("walletTransactionLog", {
        tenantId: payment.tenantId,
        walletAccountId: account._id,
        requestId: args.providerRefundId,
        entryType: "refund_receivable_recorded",
        direction: "debit",
        currency: "usd",
        amountMicroUsd: unrecoveredConsumedMicroUsd,
        balanceAfterPrepaidMicroUsd: nextPrepaidBalanceMicroUsd,
        originalPaymentId: payment.paymentIntentId,
        providerRefundId: args.providerRefundId,
        internalRefundRecordId: refundRecordId,
        idempotencyKey,
        processingStatus: "completed",
        errorCode: "ERR_REFUND_EXCEEDED_REMAINING_PREPAID",
        note: `External cash refund exceeded remaining prepaid balance; $${microToUsdDisplay(unrecoveredConsumedMicroUsd)} receivable recorded`,
        createdAt: now,
      });
    }

    return {
      outcome: "applied" as const,
      refundRecordId,
      tenantId: payment.tenantId,
      amountMicroUsd: refundMicro,
      walletDebitedMicroUsd,
      outstandingReceivableMicroUsd: unrecoveredConsumedMicroUsd,
      prepaidBalanceMicroUsd: nextPrepaidBalanceMicroUsd,
    };
  },
});
