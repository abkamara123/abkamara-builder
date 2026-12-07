import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  controlPlaneRecords: defineTable({
    tenantId: v.string(),
    collection: v.string(),
    payload: v.any(),
    createdAt: v.number(),
  }).index("by_tenant_and_collection", ["tenantId", "collection"]),

  controlRecords: defineTable({
    tenantId: v.string(),
    userId: v.string(),
    collection: v.string(),
    payload: v.any(),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_tenant_collection", ["tenantId", "collection"]),

  tenants: defineTable({
    tenantId: v.string(),
    tenantType: v.union(v.literal("personal"), v.literal("organization")),
    status: v.union(v.literal("active"), v.literal("suspended")),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_tenantId", ["tenantId"]),

  auditLogs: defineTable({
    tenantId: v.string(),
    actorId: v.string(),
    actorEmail: v.optional(v.string()),
    action: v.string(),
    resource: v.string(),
    errorCode: v.optional(v.string()),
    metadata: v.optional(v.any()),
    summary: v.optional(v.string()),
    timestamp: v.number(),
  }).index("by_tenant", ["tenantId"]),

  securityConflictLogs: defineTable({
    tenantId: v.string(),
    category: v.string(),
    referenceId: v.string(),
    errorCode: v.string(),
    metadataSummary: v.optional(v.string()),
    timestamp: v.number(),
  }).index("by_tenant", ["tenantId"]),

  platformAdmins: defineTable({
    userId: v.string(),
    email: v.optional(v.string()),
    active: v.boolean(),
    grantedAt: v.number(),
  }).index("by_userId", ["userId"]),

  organizationMemberships: defineTable({
    tenantId: v.string(),
    userId: v.string(),
    userEmail: v.optional(v.string()),
    role: v.union(v.literal("owner"), v.literal("admin"), v.literal("developer"), v.literal("viewer")),
    status: v.union(v.literal("active"), v.literal("suspended")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_tenant_user", ["tenantId", "userId"])
    .index("by_tenant_status", ["tenantId", "status"])
    .index("by_user", ["userId"]),

  projects: defineTable({
    projectKey: v.string(),
    tenantId: v.string(),
    name: v.string(),
    appCount: v.number(),
    status: v.union(v.literal("active"), v.literal("paused"), v.literal("archived")),
    createdByUserId: v.string(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_tenant_projectKey", ["tenantId", "projectKey"])
    .index("by_tenant", ["tenantId"]),

  projectMemberships: defineTable({
    tenantId: v.string(),
    projectKey: v.string(),
    userId: v.string(),
    role: v.union(v.literal("lead"), v.literal("contributor"), v.literal("viewer")),
    status: v.union(v.literal("active"), v.literal("revoked")),
    updatedAt: v.number(),
  }).index("by_tenant_project_user", ["tenantId", "projectKey", "userId"]),

  productPlans: defineTable({
    planCode: v.string(),
    name: v.string(),
    tierType: v.union(v.literal("free_self_serve"), v.literal("paid_subscription")),
    monthlyPriceMicroUsd: v.number(),
    annualPriceMicroUsd: v.number(),
    monthlyIncludedMicroUsd: v.number(),
    maxExposurePerRequestMicroUsd: v.number(),
    defaultMonthlySpendLimitMicroUsd: v.number(),
    maxSeats: v.number(),
    maxProjects: v.number(),
    maxApps: v.number(),
    allowByok: v.boolean(),
    features: v.array(v.string()),
    active: v.boolean(),
    updatedAt: v.number(),
  }).index("by_planCode", ["planCode"]),

  modelPricingCatalog: defineTable({
    pricingVersion: v.string(),
    provider: v.string(),
    model: v.string(),
    inputPer1MTokensMicroUsd: v.number(),
    outputPer1MTokensMicroUsd: v.number(),
    maxOutputTokens: v.number(),
    active: v.boolean(),
    effectiveFrom: v.number(),
  }).index("by_provider_model_version", ["provider", "model", "pricingVersion"]),

  subscriptionRegistry: defineTable({
    provider: v.string(),
    subscriptionId: v.string(),
    tenantId: v.string(),
    latestEventId: v.string(),
    latestEventCreatedAt: v.number(),
    latestEventSequence: v.number(),
    latestPlanCode: v.string(),
    latestStatus: v.union(
      v.literal("active"),
      v.literal("past_due"),
      v.literal("suspended"),
      v.literal("cancelled")
    ),
    updatedAt: v.number(),
  }).index("by_provider_subscription", ["provider", "subscriptionId"]),

  tenantEntitlements: defineTable({
    tenantId: v.string(),
    planCode: v.string(),
    provider: v.string(),
    subscriptionId: v.string(),
    billingInterval: v.union(v.literal("free"), v.literal("monthly"), v.literal("annual")),
    recurringPriceMicroUsd: v.number(),
    subscriptionStatus: v.union(
      v.literal("active"),
      v.literal("past_due"),
      v.literal("suspended"),
      v.literal("cancelled"),
      v.literal("superseded")
    ),
    effectiveFrom: v.number(),
    currentPeriodEnd: v.optional(v.number()),
    providerEventCreatedAt: v.number(),
    sequence: v.number(),
    updatedAt: v.number(),
  })
    .index("by_tenant_effective", ["tenantId", "effectiveFrom", "sequence"])
    .index("by_provider_subscription", ["provider", "subscriptionId"]),

  subscriptionEvents: defineTable({
    provider: v.string(),
    providerEventId: v.string(),
    tenantId: v.string(),
    subscriptionId: v.string(),
    planCode: v.string(),
    subscriptionStatus: v.string(),
    eventType: v.string(),
    effectiveFrom: v.number(),
    providerEventCreatedAt: v.number(),
    providerEventSequence: v.number(),
    processedAt: v.number(),
  }).index("by_provider_event", ["provider", "providerEventId"]),

  orgBillingAccounts: defineTable({
    tenantId: v.string(),
    tenantType: v.union(v.literal("personal"), v.literal("organization")),
    stripeCustomerId: v.optional(v.string()),
    planCode: v.string(),
    monthlyIncludedMicroUsd: v.number(),
    prepaidBalanceMicroUsd: v.number(),
    outstandingRefundReceivableMicroUsd: v.optional(v.number()),
    lowBalanceThresholdMicroUsd: v.number(),
    allowPrepaidFallback: v.boolean(),
    autoTopUpAuthorized: v.boolean(),
    autoTopUpDenominationMicroUsd: v.optional(v.number()),
    allowByok: v.boolean(),
    suspended: v.boolean(),
    updatedAt: v.number(),
  })
    .index("by_tenant", ["tenantId"])
    .index("by_stripe_customer", ["stripeCustomerId"]),

  spendingPolicies: defineTable({
    tenantId: v.string(),
    scopeType: v.union(v.literal("organization"), v.literal("project"), v.literal("user")),
    scopeId: v.string(),
    policySource: v.union(v.literal("plan_default"), v.literal("admin_override")),
    monthlyLimitMicroUsd: v.number(),
    maxExposurePerRequestMicroUsd: v.number(),
    updatedAt: v.number(),
  }).index("by_tenant_scope", ["tenantId", "scopeType", "scopeId"]),

  spendingApprovalRequests: defineTable({
    tenantId: v.string(),
    requestedByUserId: v.string(),
    requestType: v.union(v.literal("monthly_cap_increase"), v.literal("prepaid_topup"), v.literal("auto_topup_opt_in")),
    requestedAmountMicroUsd: v.number(),
    justification: v.string(),
    status: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
    reviewedByUserId: v.optional(v.string()),
    reviewedAt: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_tenant_status", ["tenantId", "status"]),

  allowancePeriods: defineTable({
    tenantId: v.string(),
    periodKey: v.string(),
    includedAllowanceMicroUsd: v.number(),
    consumedIncludedMicroUsd: v.number(),
    consumedPrepaidMicroUsd: v.number(),
    reservedIncludedMicroUsd: v.number(),
    reservedPrepaidMicroUsd: v.number(),
    updatedAt: v.number(),
  }).index("by_tenant_period", ["tenantId", "periodKey"]),

  scopedPeriodUsage: defineTable({
    tenantId: v.string(),
    periodKey: v.string(),
    scopeType: v.union(v.literal("project"), v.literal("user")),
    scopeId: v.string(),
    consumedMicroUsd: v.number(),
    reservedMicroUsd: v.number(),
    updatedAt: v.number(),
  }).index("by_tenant_period_scope", ["tenantId", "periodKey", "scopeType", "scopeId"]),

  gatewayIdempotency: defineTable({
    tenantId: v.string(),
    userId: v.string(),
    requestId: v.string(),
    requestHash: v.string(),
    reservationId: v.id("usageReservations"),
    createdAt: v.number(),
  }).index("by_tenant_user_request", ["tenantId", "userId", "requestId"]),

  gatewayRateEvents: defineTable({
    bucketKey: v.string(),
    timestampMs: v.number(),
  })
    .index("by_bucket_time", ["bucketKey", "timestampMs"])
    .index("by_timestamp", ["timestampMs"]),

  usageReservations: defineTable({
    requestId: v.string(),
    tenantId: v.string(),
    userId: v.string(),
    projectId: v.optional(v.string()),
    task: v.string(),
    periodKey: v.string(),
    billingSource: v.union(v.literal("platform"), v.literal("byok")),
    reservedIncludedMicroUsd: v.number(),
    reservedPrepaidMicroUsd: v.number(),
    reservedUserScopeMicroUsd: v.number(),
    reservedProjectScopeMicroUsd: v.number(),
    routingPricingSnapshot: v.object({
      routingVersion: v.string(),
      pricingVersion: v.string(),
      maxInputTokensBound: v.number(),
      cumulativeReservedMicroUsd: v.number(),
      candidates: v.array(
        v.object({
          provider: v.string(),
          model: v.string(),
          pricingVersion: v.string(),
          inputPer1MTokensMicroUsd: v.number(),
          outputPer1MTokensMicroUsd: v.number(),
          maxOutputTokens: v.number(),
        })
      ),
    }),
    finalChargeMicroUsd: v.optional(v.number()),
    status: v.union(
      v.literal("reserved"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("pending_reconciliation")
    ),
    responseSnapshot: v.optional(v.any()),
    createdAt: v.number(),
    reconciledAt: v.optional(v.number()),
  }).index("by_tenant", ["tenantId"]),

  providerAttempts: defineTable({
    reservationId: v.id("usageReservations"),
    requestId: v.string(),
    tenantId: v.string(),
    attemptIndex: v.number(),
    provider: v.string(),
    model: v.string(),
    pricingVersion: v.string(),
    outcome: v.union(v.literal("succeeded"), v.literal("definitive_failure"), v.literal("ambiguous_timeout")),
    httpStatus: v.number(),
    inputTokens: v.number(),
    outputTokens: v.number(),
    usageMeasured: v.boolean(),
    estimatedExposureMicroUsd: v.number(),
    errorCode: v.optional(v.string()),
    durationMs: v.number(),
    createdAt: v.number(),
  }).index("by_reservation", ["reservationId"]),

  usageEvents: defineTable({
    requestId: v.string(),
    tenantId: v.string(),
    userId: v.string(),
    projectId: v.optional(v.string()),
    task: v.string(),
    outcome: v.union(v.literal("completed"), v.literal("failed_with_exposure")),
    provider: v.string(),
    model: v.string(),
    billingSource: v.union(v.literal("platform"), v.literal("byok")),
    inputTokens: v.number(),
    outputTokens: v.number(),
    usageMeasured: v.boolean(),
    providerExposureMicroUsd: v.number(),
    chargedIncludedMicroUsd: v.number(),
    chargedPrepaidMicroUsd: v.number(),
    totalCustomerChargeMicroUsd: v.number(),
    createdAt: v.number(),
  })
    .index("by_tenant_time", ["tenantId", "createdAt"])
    .index("by_created", ["createdAt"]),

  billingVariances: defineTable({
    tenantId: v.string(),
    reservationId: v.id("usageReservations"),
    requestId: v.string(),
    authorizedReservationMicroUsd: v.number(),
    providerExposureMicroUsd: v.number(),
    unrecoveredOverageMicroUsd: v.number(),
    status: v.union(v.literal("platform_absorbed_pending_review"), v.literal("resolved")),
    createdAt: v.number(),
  }).index("by_tenant", ["tenantId"]),

  topUpOrders: defineTable({
    orderReference: v.string(),
    clientIdempotencyKey: v.string(),
    tenantId: v.string(),
    createdByUserId: v.string(),
    expectedAmountMicroUsd: v.number(),
    currency: v.string(),
    provider: v.string(),
    providerSessionId: v.optional(v.string()),
    checkoutUrl: v.optional(v.string()),
    providerPaymentIntentId: v.optional(v.string()),
    errorCode: v.optional(v.string()),
    status: v.union(
      v.literal("pending"),
      v.literal("session_bound"),
      v.literal("fulfilled"),
      v.literal("failed"),
      v.literal("reconciliation_required"),
      v.literal("cancelled")
    ),
    createdAt: v.number(),
    fulfilledAt: v.optional(v.number()),
  })
    .index("by_order_ref", ["orderReference"])
    .index("by_tenant_clientKey", ["tenantId", "clientIdempotencyKey"])
    .index("by_tenant", ["tenantId"]),

  stripeWebhookEvents: defineTable({
    provider: v.string(),
    providerEventId: v.string(),
    eventType: v.string(),
    livemode: v.boolean(),
    status: v.union(
      v.literal("processing"),
      v.literal("processed"),
      v.literal("reconciliation_required"),
      v.literal("failed")
    ),
    leaseOwner: v.optional(v.string()),
    leaseExpiresAt: v.number(),
    errorCode: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_provider_event", ["provider", "providerEventId"]),

  verifiedPaymentEvents: defineTable({
    provider: v.string(),
    providerEventId: v.string(),
    paymentIntentId: v.string(),
    checkoutSessionId: v.string(),
    topUpOrderId: v.string(),
    tenantId: v.string(),
    stripeCustomerId: v.optional(v.string()),
    stripeConnectedAccountId: v.optional(v.string()),
    amountMicroUsd: v.number(),
    currency: v.string(),
    livemode: v.boolean(),
    captureStatus: v.optional(
      v.union(v.literal("captured"), v.literal("unknown"), v.literal("disputed"), v.literal("voided"))
    ),
    captureVerifiedAt: v.optional(v.number()),
    totalRefundedMicroUsd: v.optional(v.number()),
    refundStatus: v.optional(
      v.union(
        v.literal("none"),
        v.literal("partially_refunded"),
        v.literal("fully_refunded"),
        v.literal("reconciliation_required")
      )
    ),
    processedAt: v.number(),
  })
    .index("by_provider_event", ["provider", "providerEventId"])
    .index("by_provider_intent", ["provider", "paymentIntentId"])
    .index("by_captureStatus", ["captureStatus"])
    .index("by_tenant", ["tenantId"]),

  paymentRefunds: defineTable({
    idempotencyKey: v.optional(v.string()),
    provider: v.string(),
    providerRefundId: v.string(),
    providerEventId: v.optional(v.string()),
    providerEventCreatedAt: v.optional(v.number()),
    paymentIntentId: v.string(),
    tenantId: v.string(),
    currency: v.optional(v.string()),
    amountMicroUsd: v.number(),
    walletDebitedMicroUsd: v.optional(v.number()),
    outstandingReceivableMicroUsd: v.optional(v.number()),
    alreadyConsumedMicroUsd: v.optional(v.number()),
    externalCashRefundedMicroUsd: v.optional(v.number()),
    status: v.optional(
      v.union(
        v.literal("received"),
        v.literal("verified"),
        v.literal("pending"),
        v.literal("processing"),
        v.literal("succeeded"),
        v.literal("failed"),
        v.literal("reconciliation_required"),
        v.literal("rejected")
      )
    ),
    internalAdjustmentStatus: v.optional(
      v.union(
        v.literal("pending_external_settlement"),
        v.literal("applied"),
        v.literal("applied_with_receivable"),
        v.literal("no_wallet_impact"),
        v.literal("reconciliation_required")
      )
    ),
    errorCode: v.string(),
    processedAt: v.number(),
    updatedAt: v.optional(v.number()),
  })
    .index("by_provider_refund", ["provider", "providerRefundId"])
    .index("by_provider_event", ["provider", "providerEventId"])
    .index("by_provider_payment_intent", ["provider", "paymentIntentId"])
    .index("by_tenant", ["tenantId"])
    .index("by_status", ["status"]),

  walletTransactionLog: defineTable({
    tenantId: v.string(),
    walletAccountId: v.optional(v.id("orgBillingAccounts")),
    requestId: v.optional(v.string()),
    entryType: v.union(
      v.literal("included_allowance_grant"),
      v.literal("prepaid_topup"),
      v.literal("prepaid_refund_debit"),
      v.literal("refund_receivable_recorded"),
      v.literal("included_usage_debit"),
      v.literal("prepaid_usage_debit"),
      v.literal("adjustment_credit"),
      v.literal("adjustment_debit")
    ),
    direction: v.optional(v.union(v.literal("credit"), v.literal("debit"))),
    currency: v.optional(v.string()),
    amountMicroUsd: v.number(),
    balanceAfterPrepaidMicroUsd: v.number(),
    originalPaymentId: v.optional(v.string()),
    providerRefundId: v.optional(v.string()),
    internalRefundRecordId: v.optional(v.id("paymentRefunds")),
    idempotencyKey: v.optional(v.string()),
    processingStatus: v.optional(v.union(v.literal("completed"), v.literal("reconciliation_required"))),
    errorCode: v.optional(v.string()),
    note: v.string(),
    createdAt: v.number(),
  }).index("by_tenant", ["tenantId"]),

  marketingAcquisitionSpend: defineTable({
    periodKey: v.string(),
    channel: v.string(),
    spendMicroUsd: v.number(),
    recordedByUserId: v.string(),
    note: v.string(),
    createdAt: v.number(),
  }).index("by_period", ["periodKey"]),

  reconciliationJobs: defineTable({
    reservationId: v.id("usageReservations"),
    tenantId: v.string(),
    payloadCanonicalJson: v.string(),
    payload: v.any(),
    attempts: v.number(),
    maxAttempts: v.number(),
    status: v.union(v.literal("pending"), v.literal("resolved"), v.literal("dead_letter")),
    leaseOwner: v.optional(v.string()),
    leaseExpiresAt: v.number(),
    lastErrorCode: v.optional(v.string()),
    nextRetryAt: v.number(),
    dueAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status_dueAt", ["status", "dueAt"])
    .index("by_reservation", ["reservationId"]),

  queueDeadLetters: defineTable({
    source: v.string(),
    reservationId: v.optional(v.string()),
    errorCode: v.string(),
    attempts: v.number(),
    createdAt: v.number(),
  }).index("by_created", ["createdAt"]),
});
