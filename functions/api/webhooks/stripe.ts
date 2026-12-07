interface Env {
  STRIPE_TEST_SECRET_KEY?: string;
  STRIPE_LIVE_SECRET_KEY?: string;
  STRIPE_TEST_WEBHOOK_SECRET?: string;
  STRIPE_TEST_WEBHOOK_SECRET_PREVIOUS?: string;
  STRIPE_LIVE_WEBHOOK_SECRET?: string;
  STRIPE_LIVE_WEBHOOK_SECRET_PREVIOUS?: string;
  STRIPE_EXPECTED_LIVEMODE?: string;
  CONVEX_URL?: string;
  CONVEX_GATEWAY_SECRET?: string;
}

type WebhookErrorCode =
  | "INVALID_SIGNATURE"
  | "MISSING_WEBHOOK_SECRET"
  | "INVALID_EVENT"
  | "ENVIRONMENT_MISMATCH"
  | "UNSUPPORTED_STRIPE_CONNECT"
  | "DUPLICATE_EVENT"
  | "EVENT_IN_FLIGHT"
  | "PAYMENT_NOT_FOUND"
  | "PAYMENT_NOT_CAPTURED"
  | "PAYMENT_OWNERSHIP_MISMATCH"
  | "CURRENCY_MISMATCH"
  | "UNSUPPORTED_CURRENCY"
  | "INVALID_REFUND_AMOUNT"
  | "PAYMENT_ALREADY_FULLY_REFUNDED"
  | "RECONCILIATION_REQUIRED"
  | "UPSTREAM_VERIFICATION_FAILED"
  | "INTERNAL_WEBHOOK_ERROR";

interface VerifiedStripeEnvironment {
  expectedLivemode: boolean;
  stripeSecretKey: string;
  webhookSecrets: string[];
}

interface ValidatedStripeEvent {
  id: string;
  type: string;
  created: number;
  apiVersion: string | null;
  livemode: boolean;
  connectedAccount: string | null;
  dataObject: Record<string, unknown>;
}

interface VerifiedOriginalPayment {
  paymentId: string;
  provider: string;
  tenantId: string;
  paymentIntentId: string;
  checkoutSessionId: string;
  paymentStripeCustomerId: string | null;
  paymentStripeConnectedAccountId: string | null;
  tenantStripeCustomerId: string | null;
  captureStatus: "captured" | "unknown" | "disputed" | "voided";
  amountMicroUsd: number;
  totalRefundedMicroUsd: number;
  storedAggregateMicroUsd: number | null;
  computedLedgerSumMicroUsd: number;
  aggregateDiscrepancy: boolean;
  discrepancyCode: string | null;
  refundStatus: "none" | "partially_refunded" | "fully_refunded" | "reconciliation_required";
  currency: string;
  livemode: boolean;
  hasBillingAccount: boolean;
  billingAccountId: string | null;
}

const STRIPE_API_ORIGIN = ["https://", "api.", "stripe.com"].join("");
const MAX_WEBHOOK_BYTES = 262_144;
const SIGNATURE_TOLERANCE_SECONDS = 300;
const SUPPORTED_CURRENCY_MINOR_EXPONENTS: Record<string, number> = { usd: 2 };

function isPositiveSafeInt(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function isNonNegativeSafeInt(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function convertMinorUnitsToLedgerMicroUnits(amountMinorUnits: number, currency: string): number | null {
  if (!isPositiveSafeInt(amountMinorUnits)) return null;
  const normalized = currency.trim().toLowerCase();
  const exponent = SUPPORTED_CURRENCY_MINOR_EXPONENTS[normalized];
  if (exponent === undefined) return null;
  const multiplier = Math.pow(10, 6 - exponent);
  if (amountMinorUnits > Math.floor(Number.MAX_SAFE_INTEGER / multiplier)) return null;
  const converted = amountMinorUnits * multiplier;
  return isPositiveSafeInt(converted) ? converted : null;
}

function webhookJsonResponse(
  status: number,
  body: { received: boolean; code?: WebhookErrorCode; status?: string }
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function resolveStripeEnvironment(env: Env): VerifiedStripeEnvironment | null {
  if (!env.CONVEX_URL || !env.CONVEX_GATEWAY_SECRET) return null;
  if (env.STRIPE_EXPECTED_LIVEMODE !== "true" && env.STRIPE_EXPECTED_LIVEMODE !== "false") return null;

  const expectedLivemode = env.STRIPE_EXPECTED_LIVEMODE === "true";

  if (expectedLivemode) {
    if (!env.STRIPE_LIVE_SECRET_KEY || !env.STRIPE_LIVE_WEBHOOK_SECRET) return null;
    if (!env.STRIPE_LIVE_SECRET_KEY.startsWith("sk_live_") && !env.STRIPE_LIVE_SECRET_KEY.startsWith("rk_live_")) {
      return null;
    }
    return {
      expectedLivemode: true,
      stripeSecretKey: env.STRIPE_LIVE_SECRET_KEY,
      webhookSecrets: [env.STRIPE_LIVE_WEBHOOK_SECRET, env.STRIPE_LIVE_WEBHOOK_SECRET_PREVIOUS || ""].filter(Boolean),
    };
  }

  if (!env.STRIPE_TEST_SECRET_KEY || !env.STRIPE_TEST_WEBHOOK_SECRET) return null;
  if (!env.STRIPE_TEST_SECRET_KEY.startsWith("sk_test_") && !env.STRIPE_TEST_SECRET_KEY.startsWith("rk_test_")) {
    return null;
  }
  return {
    expectedLivemode: false,
    stripeSecretKey: env.STRIPE_TEST_SECRET_KEY,
    webhookSecrets: [env.STRIPE_TEST_WEBHOOK_SECRET, env.STRIPE_TEST_WEBHOOK_SECRET_PREVIOUS || ""].filter(Boolean),
  };
}

async function readRawWebhookBodyBytesOnce(request: Request, maxBytes: number): Promise<Uint8Array> {
  const contentLength = request.headers.get("Content-Length");
  if (contentLength && Number(contentLength) > maxBytes) throw new Error("PAYLOAD_TOO_LARGE");
  if (!request.body) throw new Error("EMPTY_BODY");

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new Error("PAYLOAD_TOO_LARGE");
      }
      chunks.push(value);
    }
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function computeHmacSha256HexBytes(secret: string, signedBytes: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = await crypto.subtle.sign("HMAC", key, signedBytes);
  return Array.from(new Uint8Array(mac)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifyStripeRawSignatureBytes(
  rawBodyBytes: Uint8Array,
  signatureHeader: string | null,
  webhookSecrets: string[]
): Promise<boolean> {
  if (!signatureHeader || webhookSecrets.length === 0) return false;

  const timestampEntries: string[] = [];
  const v1Signatures: string[] = [];

  for (const rawPart of signatureHeader.split(",")) {
    const part = rawPart.trim();
    if (!part) continue;
    const eqIdx = part.indexOf("=");
    if (eqIdx <= 0) return false;
    const key = part.slice(0, eqIdx).trim();
    const value = part.slice(eqIdx + 1).trim();
    if (key === "t") {
      timestampEntries.push(value);
    } else if (key === "v1") {
      if (!/^[0-9a-f]{64}$/i.test(value)) return false;
      v1Signatures.push(value.toLowerCase());
    }
  }

  if (timestampEntries.length !== 1) return false;
  const rawTimestamp = timestampEntries[0];
  if (!/^\d{1,12}$/.test(rawTimestamp)) return false;

  const timestamp = Number(rawTimestamp);
  if (!isPositiveSafeInt(timestamp) || v1Signatures.length === 0) return false;

  const nowSec = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSec - timestamp) > SIGNATURE_TOLERANCE_SECONDS) return false;

  const prefixBytes = new TextEncoder().encode(`${timestamp}.`);
  const signedPayloadBytes = new Uint8Array(prefixBytes.length + rawBodyBytes.length);
  signedPayloadBytes.set(prefixBytes, 0);
  signedPayloadBytes.set(rawBodyBytes, prefixBytes.length);

  for (const secret of webhookSecrets) {
    const expectedHex = await computeHmacSha256HexBytes(secret, signedPayloadBytes);
    for (const candidate of v1Signatures) {
      if (timingSafeEqualHex(expectedHex, candidate)) return true;
    }
  }
  return false;
}

function normalizeStripeId(val: unknown): string {
  if (typeof val === "string") return val.trim();
  if (val && typeof val === "object" && typeof (val as any).id === "string") {
    return (val as any).id.trim();
  }
  return "";
}

function parseAndValidateStripeEvent(rawBodyBytes: Uint8Array): ValidatedStripeEvent | null {
  let parsed: any;
  try {
    parsed = JSON.parse(new TextDecoder().decode(rawBodyBytes));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  if (parsed.object !== "event") return null;

  const id = typeof parsed.id === "string" ? parsed.id.trim() : "";
  const type = typeof parsed.type === "string" ? parsed.type.trim() : "";
  const created = parsed.created;
  const livemode = parsed.livemode;
  const apiVersion = typeof parsed.api_version === "string" ? parsed.api_version : null;
  const connectedAccount =
    typeof parsed.account === "string" && parsed.account.trim().length > 0 ? parsed.account.trim() : null;
  const dataObject = parsed.data?.object;

  if (!/^evt_[A-Za-z0-9_]{8,120}$/.test(id)) return null;
  if (!type || type.length > 100) return null;
  if (!isPositiveSafeInt(created)) return null;
  if (typeof livemode !== "boolean") return null;
  if (!dataObject || typeof dataObject !== "object" || Array.isArray(dataObject)) return null;

  return { id, type, created, apiVersion, livemode, connectedAccount, dataObject };
}

class ControlledConvexError extends Error {
  readonly code: WebhookErrorCode = "UPSTREAM_VERIFICATION_FAILED";
  constructor() {
    super("UPSTREAM_VERIFICATION_FAILED");
  }
}

async function callConvexEndpoint<T>(
  env: Env,
  kind: "query" | "mutation",
  path: string,
  args: Record<string, unknown>
): Promise<T> {
  const endpoint = new URL(kind === "query" ? "/api/query" : "/api/mutation", env.CONVEX_URL!).toString();
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      path,
      args: { ...args, gatewaySecret: env.CONVEX_GATEWAY_SECRET! },
      format: "json",
    }),
    signal: AbortSignal.timeout(10_000),
  });

  let data: any;
  try {
    data = await res.json();
  } catch {
    throw new ControlledConvexError();
  }

  if (!res.ok || data?.status !== "success") throw new ControlledConvexError();
  return data.value as T;
}

async function fetchStripeJson(stripeSecretKey: string, pathWithQuery: string): Promise<any | null> {
  const url = new URL(pathWithQuery, STRIPE_API_ORIGIN).toString();
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${stripeSecretKey}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

async function verifyOriginalPaymentForRefund(
  env: Env,
  params: {
    paymentIntentId: string;
    expectedLivemode: boolean;
    refundCurrency: string;
    refundAmountMinorUnits: number;
  }
): Promise<
  | { ok: true; payment: VerifiedOriginalPayment; refundAmountMicroUsd: number }
  | { ok: false; code: WebhookErrorCode; tenantId?: string }
> {
  const normalizedCurrency = params.refundCurrency.trim().toLowerCase();
  if (SUPPORTED_CURRENCY_MINOR_EXPONENTS[normalizedCurrency] === undefined) {
    return { ok: false, code: "UNSUPPORTED_CURRENCY" };
  }

  const refundAmountMicroUsd = convertMinorUnitsToLedgerMicroUnits(params.refundAmountMinorUnits, normalizedCurrency);
  if (refundAmountMicroUsd === null || !isPositiveSafeInt(refundAmountMicroUsd)) {
    return { ok: false, code: "INVALID_REFUND_AMOUNT" };
  }

  const payment = await callConvexEndpoint<VerifiedOriginalPayment | null>(
    env,
    "query",
    "refunds:getVerifiedPaymentForRefundCheck",
    { provider: "stripe", paymentIntentId: params.paymentIntentId }
  );

  if (!payment) return { ok: false, code: "PAYMENT_NOT_FOUND" };
  if (payment.provider !== "stripe" || payment.paymentIntentId !== params.paymentIntentId) {
    return { ok: false, code: "PAYMENT_OWNERSHIP_MISMATCH", tenantId: payment.tenantId };
  }
  if (payment.paymentStripeConnectedAccountId) {
    return { ok: false, code: "UNSUPPORTED_STRIPE_CONNECT", tenantId: payment.tenantId };
  }
  if (payment.aggregateDiscrepancy || payment.refundStatus === "reconciliation_required") {
    return { ok: false, code: "RECONCILIATION_REQUIRED", tenantId: payment.tenantId };
  }
  if (payment.captureStatus === "unknown") {
    return { ok: false, code: "RECONCILIATION_REQUIRED", tenantId: payment.tenantId };
  }
  if (payment.captureStatus !== "captured") {
    return { ok: false, code: "PAYMENT_NOT_CAPTURED", tenantId: payment.tenantId };
  }
  if (payment.livemode !== params.expectedLivemode) {
    return { ok: false, code: "ENVIRONMENT_MISMATCH", tenantId: payment.tenantId };
  }
  if (payment.currency.toLowerCase() !== normalizedCurrency) {
    return { ok: false, code: "CURRENCY_MISMATCH", tenantId: payment.tenantId };
  }
  if (!isPositiveSafeInt(payment.amountMicroUsd) || !isNonNegativeSafeInt(payment.totalRefundedMicroUsd)) {
    return { ok: false, code: "RECONCILIATION_REQUIRED", tenantId: payment.tenantId };
  }
  if (!payment.hasBillingAccount || !payment.billingAccountId) {
    return { ok: false, code: "RECONCILIATION_REQUIRED", tenantId: payment.tenantId };
  }
  if (!payment.paymentStripeCustomerId || !payment.tenantStripeCustomerId) {
    return { ok: false, code: "RECONCILIATION_REQUIRED", tenantId: payment.tenantId };
  }
  if (payment.paymentStripeCustomerId !== payment.tenantStripeCustomerId) {
    return { ok: false, code: "PAYMENT_OWNERSHIP_MISMATCH", tenantId: payment.tenantId };
  }
  if (payment.refundStatus === "fully_refunded" || payment.totalRefundedMicroUsd >= payment.amountMicroUsd) {
    return { ok: false, code: "PAYMENT_ALREADY_FULLY_REFUNDED", tenantId: payment.tenantId };
  }
  if (payment.totalRefundedMicroUsd > Number.MAX_SAFE_INTEGER - refundAmountMicroUsd || payment.totalRefundedMicroUsd + refundAmountMicroUsd > payment.amountMicroUsd) {
    return { ok: false, code: "INVALID_REFUND_AMOUNT", tenantId: payment.tenantId };
  }

  return { ok: true, payment, refundAmountMicroUsd };
}

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const { request, env } = context;

    const stripeEnv = resolveStripeEnvironment(env);
    if (!stripeEnv) return webhookJsonResponse(503, { received: false, code: "MISSING_WEBHOOK_SECRET" });
    if (request.headers.get("Stripe-Account")) {
      return webhookJsonResponse(400, { received: false, code: "UNSUPPORTED_STRIPE_CONNECT" });
    }

    let rawBodyBytes: Uint8Array;
    try {
      rawBodyBytes = await readRawWebhookBodyBytesOnce(request, MAX_WEBHOOK_BYTES);
    } catch {
      return webhookJsonResponse(400, { received: false, code: "INVALID_EVENT" });
    }

    const sigHeader = request.headers.get("Stripe-Signature");
    const signatureValid = await verifyStripeRawSignatureBytes(rawBodyBytes, sigHeader, stripeEnv.webhookSecrets);
    if (!signatureValid) return webhookJsonResponse(401, { received: false, code: "INVALID_SIGNATURE" });

    const event = parseAndValidateStripeEvent(rawBodyBytes);
    if (!event) return webhookJsonResponse(400, { received: false, code: "INVALID_EVENT" });
    if (event.livemode !== stripeEnv.expectedLivemode) {
      return webhookJsonResponse(400, { received: false, code: "ENVIRONMENT_MISMATCH" });
    }
    if (event.connectedAccount) {
      return webhookJsonResponse(400, { received: false, code: "UNSUPPORTED_STRIPE_CONNECT" });
    }

    const leaseOwner = `stripe_hook_${crypto.randomUUID()}`;
    const claim = await callConvexEndpoint<{ status: "claimed" | "already_processed" | "in_flight" | "conflict" }>(
      env,
      "mutation",
      "refunds:claimStripeWebhookEvent",
      { providerEventId: event.id, eventType: event.type, livemode: event.livemode, leaseOwner }
    );

    if (claim.status === "already_processed") {
      return webhookJsonResponse(200, { received: true, code: "DUPLICATE_EVENT", status: "already_processed" });
    }
    if (claim.status === "in_flight") {
      return webhookJsonResponse(409, { received: false, code: "EVENT_IN_FLIGHT" });
    }
    if (claim.status === "conflict") {
      await callConvexEndpoint(env, "mutation", "refunds:recordRefundConflict", {
        tenantId: "system",
        category: "stripe_webhook_event_conflict",
        referenceId: event.id,
        errorCode: "DUPLICATE_EVENT",
      }).catch(() => {});
      return webhookJsonResponse(409, { received: false, code: "DUPLICATE_EVENT" });
    }

    try {
      if (event.type === "checkout.session.completed") {
        const checkoutSessionId = normalizeStripeId(event.dataObject.id);
        const metadata = (event.dataObject.metadata as Record<string, unknown>) || {};
        const topUpOrderId = typeof metadata.topUpOrderId === "string" ? metadata.topUpOrderId.trim() : "";
        const tenantId = typeof metadata.tenantId === "string" ? metadata.tenantId.trim() : "";

        if (!checkoutSessionId || !topUpOrderId || !tenantId) {
          await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
            providerEventId: event.id,
            leaseOwner,
            finalStatus: "failed",
            errorCode: "INVALID_EVENT",
          });
          return webhookJsonResponse(400, { received: false, code: "INVALID_EVENT" });
        }

        const verifiedSession = await fetchStripeJson(
          stripeEnv.stripeSecretKey,
          `/v1/checkout/sessions/${encodeURIComponent(checkoutSessionId)}?expand[]=payment_intent`
        );
        if (!verifiedSession) return webhookJsonResponse(502, { received: false, code: "UPSTREAM_VERIFICATION_FAILED" });

        const piObj = verifiedSession.payment_intent;
        const paymentIntentId = normalizeStripeId(piObj);
        const stripeCustomerId = normalizeStripeId(verifiedSession.customer) || normalizeStripeId(piObj?.customer);
        if (piObj?.on_behalf_of || piObj?.transfer_data?.destination || piObj?.application) {
          await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
            providerEventId: event.id,
            leaseOwner,
            finalStatus: "reconciliation_required",
            errorCode: "UNSUPPORTED_STRIPE_CONNECT",
          });
          return webhookJsonResponse(400, { received: false, code: "UNSUPPORTED_STRIPE_CONNECT" });
        }

        const amountTotalCents = Number(verifiedSession.amount_total ?? 0);
        const amountReceivedCents = Number(piObj?.amount_received ?? 0);
        const amountMicroUsd = convertMinorUnitsToLedgerMicroUnits(amountReceivedCents, "usd");

        if (
          verifiedSession.id !== checkoutSessionId ||
          verifiedSession.livemode !== stripeEnv.expectedLivemode ||
          verifiedSession.mode !== "payment" ||
          verifiedSession.payment_status !== "paid" ||
          piObj?.status !== "succeeded" ||
          !paymentIntentId ||
          !stripeCustomerId ||
          verifiedSession.metadata?.topUpOrderId !== topUpOrderId ||
          verifiedSession.metadata?.tenantId !== tenantId ||
          piObj?.metadata?.topUpOrderId !== topUpOrderId ||
          piObj?.metadata?.tenantId !== tenantId ||
          String(verifiedSession.currency || "").toLowerCase() !== "usd" ||
          String(piObj?.currency || "").toLowerCase() !== "usd" ||
          amountReceivedCents !== amountTotalCents ||
          amountMicroUsd === null
        ) {
          await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
            providerEventId: event.id,
            leaseOwner,
            finalStatus: "reconciliation_required",
            errorCode: "RECONCILIATION_REQUIRED",
          });
          return webhookJsonResponse(400, { received: false, code: "RECONCILIATION_REQUIRED" });
        }

        await callConvexEndpoint(env, "mutation", "usageLedger:applyVerifiedPaymentWebhook", {
          provider: "stripe",
          providerEventId: event.id,
          paymentIntentId,
          checkoutSessionId,
          topUpOrderId,
          tenantId,
          stripeCustomerId,
          amountMicroUsd,
          currency: "usd",
          livemode: stripeEnv.expectedLivemode,
          sessionMode: "payment",
        });

        await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
          providerEventId: event.id,
          leaseOwner,
          finalStatus: "processed",
        });
        return webhookJsonResponse(200, { received: true, status: "payment_settled" });
      }

      if (
        event.type === "refund.created" ||
        event.type === "refund.updated" ||
        event.type === "charge.refund.updated" ||
        event.type === "charge.refunded"
      ) {
        const refundIdsToProcess: string[] = [];
        if (event.dataObject.object === "refund") {
          const rid = normalizeStripeId(event.dataObject.id);
          if (rid) refundIdsToProcess.push(rid);
        } else if (event.dataObject.object === "charge") {
          const chargeRefunds = (event.dataObject.refunds as any)?.data;
          if (Array.isArray(chargeRefunds)) {
            for (const item of chargeRefunds) {
              const rid = normalizeStripeId(item?.id);
              if (rid) refundIdsToProcess.push(rid);
            }
          }
        }

        if (refundIdsToProcess.length === 0) {
          await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
            providerEventId: event.id,
            leaseOwner,
            finalStatus: "failed",
            errorCode: "INVALID_EVENT",
          });
          return webhookJsonResponse(400, { received: false, code: "INVALID_EVENT" });
        }

        for (const refundId of refundIdsToProcess) {
          const verifiedRefund = await fetchStripeJson(
            stripeEnv.stripeSecretKey,
            `/v1/refunds/${encodeURIComponent(refundId)}`
          );
          if (!verifiedRefund || verifiedRefund.id !== refundId) {
            return webhookJsonResponse(502, { received: false, code: "UPSTREAM_VERIFICATION_FAILED" });
          }

          const paymentIntentId = normalizeStripeId(verifiedRefund.payment_intent);
          const refundCurrency = String(verifiedRefund.currency || "").toLowerCase();
          const refundAmountMinorUnits = Number(verifiedRefund.amount ?? 0);
          const rawRefundStatus = String(verifiedRefund.status || "");

          if (
            !paymentIntentId ||
            !isPositiveSafeInt(refundAmountMinorUnits) ||
            !["pending", "requires_action", "succeeded", "failed", "canceled"].includes(rawRefundStatus)
          ) {
            await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
              providerEventId: event.id,
              leaseOwner,
              finalStatus: "reconciliation_required",
              errorCode: "INVALID_REFUND_AMOUNT",
            });
            return webhookJsonResponse(400, { received: false, code: "INVALID_REFUND_AMOUNT" });
          }

          const verifiedPi = await fetchStripeJson(
            stripeEnv.stripeSecretKey,
            `/v1/payment_intents/${encodeURIComponent(paymentIntentId)}`
          );
          if (!verifiedPi || verifiedPi.id !== paymentIntentId) {
            return webhookJsonResponse(502, { received: false, code: "UPSTREAM_VERIFICATION_FAILED" });
          }
          if (verifiedPi.livemode !== stripeEnv.expectedLivemode) {
            await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
              providerEventId: event.id,
              leaseOwner,
              finalStatus: "reconciliation_required",
              errorCode: "ENVIRONMENT_MISMATCH",
            });
            return webhookJsonResponse(400, { received: false, code: "ENVIRONMENT_MISMATCH" });
          }
          if (verifiedPi.on_behalf_of || verifiedPi.transfer_data?.destination || verifiedPi.application) {
            await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
              providerEventId: event.id,
              leaseOwner,
              finalStatus: "reconciliation_required",
              errorCode: "UNSUPPORTED_STRIPE_CONNECT",
            });
            return webhookJsonResponse(400, { received: false, code: "UNSUPPORTED_STRIPE_CONNECT" });
          }

          const preCheck = await verifyOriginalPaymentForRefund(env, {
            paymentIntentId,
            expectedLivemode: stripeEnv.expectedLivemode,
            refundCurrency,
            refundAmountMinorUnits,
          });
          if (!preCheck.ok) {
            await callConvexEndpoint(env, "mutation", "refunds:recordRefundConflict", {
              tenantId: preCheck.tenantId ?? "unresolved_payment_owner",
              category: "refund_precheck_rejected",
              referenceId: refundId,
              errorCode: preCheck.code,
            }).catch(() => {});
            await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
              providerEventId: event.id,
              leaseOwner,
              finalStatus: "reconciliation_required",
              errorCode: preCheck.code,
            });
            return webhookJsonResponse(200, { received: true, code: preCheck.code, status: "quarantined" });
          }

          const stripePiCustomerId = normalizeStripeId(verifiedPi.customer);
          if (!stripePiCustomerId || stripePiCustomerId !== preCheck.payment.paymentStripeCustomerId) {
            await callConvexEndpoint(env, "mutation", "refunds:recordRefundConflict", {
              tenantId: preCheck.payment.tenantId,
              category: "refund_stripe_customer_mismatch",
              referenceId: refundId,
              errorCode: "PAYMENT_OWNERSHIP_MISMATCH",
            }).catch(() => {});
            await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
              providerEventId: event.id,
              leaseOwner,
              finalStatus: "reconciliation_required",
              errorCode: "PAYMENT_OWNERSHIP_MISMATCH",
            });
            return webhookJsonResponse(200, { received: true, code: "PAYMENT_OWNERSHIP_MISMATCH", status: "quarantined" });
          }

          const mappedStatus =
            rawRefundStatus === "succeeded"
              ? "succeeded"
              : rawRefundStatus === "failed" || rawRefundStatus === "canceled"
              ? "failed"
              : "pending";

          const settleRes = await callConvexEndpoint<{
            outcome: string;
            errorCode?: string;
            tenantId?: string;
            referenceId?: string;
          }>(env, "mutation", "refunds:applyVerifiedRefundWebhook", {
            provider: "stripe",
            providerEventId: event.id,
            providerEventCreatedAt: event.created * 1000,
            providerRefundId: refundId,
            paymentIntentId,
            expectedTenantId: preCheck.payment.tenantId,
            currency: refundCurrency,
            amountMicroUsd: preCheck.refundAmountMicroUsd,
            providerRefundStatus: mappedStatus,
            livemode: stripeEnv.expectedLivemode,
            reasonCode: String(verifiedRefund.reason || "stripe_verified_refund").slice(0, 64),
          });

          if (settleRes.outcome === "conflict" || settleRes.outcome === "reconciliation_required" || settleRes.outcome === "rejected") {
            await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
              providerEventId: event.id,
              leaseOwner,
              finalStatus: "reconciliation_required",
              errorCode: settleRes.errorCode ?? "RECONCILIATION_REQUIRED",
            });
            return webhookJsonResponse(200, { received: true, status: "quarantined" });
          }
        }

        await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
          providerEventId: event.id,
          leaseOwner,
          finalStatus: "processed",
        });
        return webhookJsonResponse(200, { received: true, status: "refund_processed" });
      }

      await callConvexEndpoint(env, "mutation", "refunds:finalizeStripeWebhookEvent", {
        providerEventId: event.id,
        leaseOwner,
        finalStatus: "processed",
      });
      return webhookJsonResponse(200, { received: true, status: "ignored_event_type" });
    } catch {
      return webhookJsonResponse(502, { received: false, code: "UPSTREAM_VERIFICATION_FAILED" });
    }
  } catch {
    return webhookJsonResponse(500, { received: false, code: "INTERNAL_WEBHOOK_ERROR" });
  }
};
