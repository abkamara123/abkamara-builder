import { v } from "convex/values";
import { internalMutation, mutation, query } from "./_generated/server";

export const ROUTING_VERSION = "v6.2.3-router";
export const PRICING_VERSION = "v6.2.3-pricing";
export const ALLOWED_TOPUP_MICRO_USD = new Set([5_000_000, 10_000_000, 25_000_000, 50_000_000]);

export function assertGatewaySecret(secret: string) {
  const expected = process.env.CONVEX_GATEWAY_SECRET;
  if (!expected || secret !== expected) throw new Error("Unauthorized gateway secret");
}

export function assertPositiveInt(value: number, label: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`Invalid ${label}`);
  return value;
}

export function assertNonNegativeInt(value: number, label: string): number {
  if (!Number.isSafeInteger(value) || value < 0) throw new Error(`Invalid ${label}`);
  return value;
}

export function microToUsdDisplay(microUsd: number): string {
  return (microUsd / 1_000_000).toFixed(2);
}

export async function getUniqueSingle<T>(rows: T[], label: string): Promise<T | null> {
  if (rows.length > 1) throw new Error(`Duplicate invariant violation for ${label}`);
  return rows[0] ?? null;
}

export function currentMonthPeriodKey(now = Date.now()): string {
  const d = new Date(now);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export async function resolveAuthoritativeTenant(ctx: any, identity: any, requestedOrgId?: string) {
  const userId = identity.subject;
  if (requestedOrgId) {
    const membership = await ctx.db
      .query("organizationMemberships")
      .withIndex("by_tenant_user", (q: any) => q.eq("tenantId", requestedOrgId).eq("userId", userId))
      .first();
    if (!membership || membership.status !== "active") {
      throw new Error("Forbidden: active organization membership required");
    }
    return {
      tenantId: requestedOrgId,
      tenantType: "organization" as const,
      userId,
      userEmail: identity.email,
      orgRole: membership.role,
    };
  }
  return {
    tenantId: `personal_${userId}`,
    tenantType: "personal" as const,
    userId,
    userEmail: identity.email,
    orgRole: "owner" as const,
  };
}
