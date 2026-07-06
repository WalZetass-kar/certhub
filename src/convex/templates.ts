import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";

// List templates for an organization
export const list = query({
  args: {
    organizationId: v.id("organizations"),
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    isPremium: v.optional(v.boolean()),
    isFavorite: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    let templates = await ctx.db
      .query("templates")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    if (args.category && args.category !== "All") {
      templates = templates.filter((t) => t.category === args.category);
    }
    if (args.search) {
      const q = args.search.toLowerCase();
      templates = templates.filter((t) => t.name.toLowerCase().includes(q));
    }
    if (args.isPremium !== undefined) {
      templates = templates.filter((t) => t.isPremium === args.isPremium);
    }
    if (args.isFavorite !== undefined) {
      templates = templates.filter((t) => t.isFavorite === args.isFavorite);
    }

    return templates;
  },
});

// Get single template
export const get = query({
  args: { id: v.id("templates") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Create template
export const create = mutation({
  args: {
    name: v.string(),
    category: v.string(),
    description: v.optional(v.string()),
    organizationId: v.id("organizations"),
    backgroundUrl: v.optional(v.string()),
    isPremium: v.boolean(),
    elements: v.optional(v.array(v.object({
      type: v.string(),
      x: v.number(),
      y: v.number(),
      width: v.number(),
      height: v.number(),
      fontSize: v.optional(v.number()),
      fontFamily: v.optional(v.string()),
      fontWeight: v.optional(v.string()),
      color: v.optional(v.string()),
      opacity: v.optional(v.number()),
      rotation: v.optional(v.number()),
      content: v.optional(v.string()),
    }))),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    return await ctx.db.insert("templates", {
      ...args,
      elements: args.elements || [],
      isFavorite: false,
      usageCount: 0,
    });
  },
});

// Update template
export const update = mutation({
  args: {
    id: v.id("templates"),
    name: v.optional(v.string()),
    category: v.optional(v.string()),
    description: v.optional(v.string()),
    backgroundUrl: v.optional(v.string()),
    isPremium: v.optional(v.boolean()),
    isFavorite: v.optional(v.boolean()),
    elements: v.optional(v.array(v.object({
      type: v.string(),
      x: v.number(),
      y: v.number(),
      width: v.number(),
      height: v.number(),
      fontSize: v.optional(v.number()),
      fontFamily: v.optional(v.string()),
      fontWeight: v.optional(v.string()),
      color: v.optional(v.string()),
      opacity: v.optional(v.number()),
      rotation: v.optional(v.number()),
      content: v.optional(v.string()),
    }))),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

// Toggle favorite
export const toggleFavorite = mutation({
  args: { id: v.id("templates") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const template = await ctx.db.get(args.id);
    if (!template) throw new Error("Template not found");

    await ctx.db.patch(args.id, { isFavorite: !template.isFavorite });
  },
});

// Delete template
export const remove = mutation({
  args: { id: v.id("templates") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");
    await ctx.db.delete(args.id);
  },
});

// Increment usage count
export const incrementUsage = mutation({
  args: { id: v.id("templates") },
  handler: async (ctx, args) => {
    const template = await ctx.db.get(args.id);
    if (!template) throw new Error("Template not found");
    await ctx.db.patch(args.id, { usageCount: template.usageCount + 1 });
  },
});

// Get template stats
export const stats = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    const templates = await ctx.db
      .query("templates")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    return {
      total: templates.length,
      premium: templates.filter((t) => t.isPremium).length,
      categories: [...new Set(templates.map((t) => t.category))],
    };
  },
});
