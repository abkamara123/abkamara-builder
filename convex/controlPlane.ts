import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const listCollection = query({
  args: { tenantId: v.string(), collection: v.string() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];
    const rows = await ctx.db
      .query("controlRecords")
      .withIndex("by_tenant_collection", (q) =>
        q.eq("tenantId", args.tenantId).eq("collection", args.collection)
      )
      .order("desc")
      .collect();
    return rows.map((r) => ({ _id: r._id, ...r.payload }));
  },
});

export const createRecord = mutation({
  args: { tenantId: v.string(), collection: v.string(), payload: v.any() },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Unauthenticated Control Plane request");
    const now = Date.now();
    const id = await ctx.db.insert("controlRecords", {
      tenantId: args.tenantId,
      userId: identity.subject,
      collection: args.collection,
      payload: args.payload,
      createdAt: now,
      updatedAt: now,
    });
    await ctx.db.insert("auditLogs", {
      tenantId: args.tenantId,
      actorId: identity.subject,
      actorEmail: identity.email,
      action: "CREATE",
      resource: args.collection,
      metadata: { recordId: id },
      timestamp: now,
    });
    return { _id: id, ...args.payload };
  },
});
