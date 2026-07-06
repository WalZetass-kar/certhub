import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser } from "./users";

// List team members
export const list = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const team = await ctx.db
      .query("teams")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    const members = await Promise.all(
      team.map(async (t) => {
        const member = t.userId ? await ctx.db.get(t.userId) : null;
        return {
          ...t,
          user: member
            ? { name: member.name, email: member.email, image: member.image }
            : null,
        };
      })
    );

    return members;
  },
});

// Invite team member
export const invite = mutation({
  args: {
    organizationId: v.id("organizations"),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("editor"), v.literal("viewer")),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    // Check if already invited
    const existing = await ctx.db
      .query("teams")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();
    
    const alreadyExists = existing.find((t) => t.invitedEmail === args.email);
    if (alreadyExists) throw new Error("User already invited");

    await ctx.db.insert("teams", {
      organizationId: args.organizationId,
      userId: undefined as any,
      role: args.role,
      invitedEmail: args.email,
      status: "pending",
    });
  },
});

// Update team member role
export const updateRole = mutation({
  args: {
    teamId: v.id("teams"),
    role: v.union(v.literal("owner"), v.literal("admin"), v.literal("editor"), v.literal("viewer")),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");
    await ctx.db.patch(args.teamId, { role: args.role });
  },
});

// Remove team member
export const remove = mutation({
  args: { teamId: v.id("teams") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");
    await ctx.db.delete(args.teamId);
  },
});

// Accept invitation
export const acceptInvite = mutation({
  args: { teamId: v.id("teams") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const team = await ctx.db.get(args.teamId);
    if (!team) throw new Error("Invitation not found");
    if (team.invitedEmail !== user.email) throw new Error("This invitation is for another user");

    await ctx.db.patch(args.teamId, {
      userId: user._id,
      status: "active",
    });

    // Set user's organization
    await ctx.db.patch(user._id, { organizationId: team.organizationId });
  },
});

// Get pending invitations for current user
export const getPendingInvitations = query({
  handler: async (ctx) => {
    const user = await getCurrentUser(ctx);
    if (!user || !user.email) return [];

    const allTeams = await ctx.db.query("teams").collect();
    const pending = allTeams.filter(
      (t) => t.invitedEmail === user.email && t.status === "pending"
    );

    return await Promise.all(
      pending.map(async (t) => {
        const org = await ctx.db.get(t.organizationId);
        return { ...t, organization: org };
      })
    );
  },
});
