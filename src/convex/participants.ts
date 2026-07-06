import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";

// List participants
export const list = query({
  args: {
    organizationId: v.id("organizations"),
    search: v.optional(v.string()),
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    let participants = await ctx.db
      .query("participants")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .order("desc")
      .collect();

    if (args.search) {
      const q = args.search.toLowerCase();
      participants = participants.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.email.toLowerCase().includes(q)
      );
    }

    return participants;
  },
});

// Get single participant
export const get = query({
  args: { id: v.id("participants") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create participant
export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    organizationId: v.id("organizations"),
    metadata: v.optional(v.object({})),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    return await ctx.db.insert("participants", {
      name: args.name,
      email: args.email,
      organizationId: args.organizationId,
      metadata: args.metadata,
      certificateCount: 0,
    });
  },
});

// Bulk create participants
export const bulkCreate = mutation({
  args: {
    participants: v.array(v.object({
      name: v.string(),
      email: v.string(),
      organizationId: v.id("organizations"),
    })),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const ids: string[] = [];
    for (const p of args.participants) {
      const id = await ctx.db.insert("participants", {
        name: p.name,
        email: p.email,
        organizationId: p.organizationId,
        certificateCount: 0,
      });
      ids.push(id);
    }
    return ids;
  },
});

// Update participant
export const update = mutation({
  args: {
    id: v.id("participants"),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    metadata: v.optional(v.object({})),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");
    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

// Delete participant
export const remove = mutation({
  args: { id: v.id("participants") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");
    await ctx.db.delete(args.id);
  },
});

// Bulk delete
export const bulkRemove = mutation({
  args: { ids: v.array(v.id("participants")) },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");
    for (const id of args.ids) {
      await ctx.db.delete(id);
    }
  },
});

// Get participant stats
export const stats = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    const participants = await ctx.db
      .query("participants")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();
    return {
      total: participants.length,
      withCertificates: participants.filter((p) => (p.certificateCount || 0) > 0).length,
    };
  },
});
