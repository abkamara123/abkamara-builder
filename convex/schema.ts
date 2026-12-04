import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  controlPlaneRecords: defineTable({
    tenantId: v.string(),
    collection: v.string(),
    payload: v.any(),
    createdAt: v.number(),
  }).index("by_tenant_and_collection", ["tenantId", "collection"]),
});
