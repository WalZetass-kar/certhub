import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";

// Get organization
export const get = query({
  args: { id: v.id("organizations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Get organization by slug
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const orgs = await ctx.db
      .query("organizations")
      .withIndex("slug", (q) => q.eq("slug", args.slug))
      .collect();
    return orgs[0] || null;
  },
});

// Create organization
export const create = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    logo: v.optional(v.string()),
    address: v.optional(v.string()),
    website: v.optional(v.string()),
    email: v.optional(v.string()),
    contactPerson: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const orgId = await ctx.db.insert("organizations", {
      name: args.name,
      slug: args.slug,
      logo: args.logo,
      address: args.address,
      website: args.website,
      email: args.email,
      contactPerson: args.contactPerson,
      plan: "free",
      certificateCount: 0,
      verifiedCount: 0,
    });

    // Add creator as owner
    await ctx.db.insert("teams", {
      organizationId: orgId,
      userId: user._id,
      role: "owner",
      status: "active",
    });

    // Set user's organization
    await ctx.db.patch(user._id, { organizationId: orgId, role: "owner" });

    return orgId;
  },
});

// Update organization
export const update = mutation({
  args: {
    id: v.id("organizations"),
    name: v.optional(v.string()),
    slug: v.optional(v.string()),
    logo: v.optional(v.string()),
    address: v.optional(v.string()),
    website: v.optional(v.string()),
    email: v.optional(v.string()),
    contactPerson: v.optional(v.string()),
    plan: v.optional(v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise"))),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

// Get user's organizations
export const getUserOrganizations = query({
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user) return [];

    const teamMemberships = await ctx.db
      .query("teams")
      .withIndex("userId", (q) => q.eq("userId", user._id))
      .collect();

    const orgs = await Promise.all(
      teamMemberships.map((tm) => ctx.db.get(tm.organizationId))
    );

    return orgs.filter(Boolean);
  },
});

// Get org dashboard stats
export const dashboardStats = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    const certificates = await ctx.db
      .query("certificates")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    const templates = await ctx.db
      .query("templates")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    const participants = await ctx.db
      .query("participants")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    const team = await ctx.db
      .query("teams")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    // Monthly issuance for chart
    const monthlyData: Record<string, number> = {};
    certificates.forEach((c) => {
      if (c.issueDate) {
        const month = c.issueDate.substring(0, 7); // YYYY-MM
        monthlyData[month] = (monthlyData[month] || 0) + 1;
      }
    });

    return {
      totalCertificates: certificates.length,
      totalTemplates: templates.length,
      totalParticipants: participants.length,
      totalTeamMembers: team.length,
      issuedCertificates: certificates.filter((c) => c.status === "issued" || c.status === "verified").length,
      verifiedCertificates: certificates.filter((c) => c.status === "verified").length,
      monthlyIssuance: monthlyData,
      recentCertificates: certificates.slice(-5).reverse(),
    };
  },
});
