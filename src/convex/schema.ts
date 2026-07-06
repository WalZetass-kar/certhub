import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  OWNER: "owner",
  EDITOR: "editor",
  VIEWER: "viewer",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.OWNER),
  v.literal(ROLES.EDITOR),
  v.literal(ROLES.VIEWER),
);
export type Role = Infer<typeof roleValidator>;

export const certificateStatusValidator = v.union(
  v.literal("draft"),
  v.literal("issued"),
  v.literal("verified"),
  v.literal("expired"),
);

const schema = defineSchema(
  {
    ...authTables,

    users: defineTable({
      name: v.optional(v.string()),
      image: v.optional(v.string()),
      email: v.optional(v.string()),
      emailVerificationTime: v.optional(v.number()),
      isAnonymous: v.optional(v.boolean()),
      role: v.optional(roleValidator),
      organizationId: v.optional(v.id("organizations")),
    })
      .index("email", ["email"])
      .index("organizationId", ["organizationId"]),

    organizations: defineTable({
      name: v.string(),
      slug: v.string(),
      logo: v.optional(v.string()),
      address: v.optional(v.string()),
      website: v.optional(v.string()),
      email: v.optional(v.string()),
      contactPerson: v.optional(v.string()),
      plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
      certificateCount: v.optional(v.number()),
      verifiedCount: v.optional(v.number()),
    })
      .index("slug", ["slug"]),

    templates: defineTable({
      name: v.string(),
      category: v.string(),
      description: v.optional(v.string()),
      organizationId: v.id("organizations"),
      backgroundUrl: v.optional(v.string()),
      isPremium: v.boolean(),
      isFavorite: v.boolean(),
      usageCount: v.number(),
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
    })
      .index("organizationId", ["organizationId"])
      .index("category", ["category"]),

    certificates: defineTable({
      certificateId: v.string(),
      recipientName: v.string(),
      recipientEmail: v.optional(v.string()),
      eventName: v.string(),
      description: v.optional(v.string()),
      issueDate: v.string(),
      organizationId: v.id("organizations"),
      templateId: v.id("templates"),
      status: certificateStatusValidator,
      verificationCode: v.string(),
      metadata: v.optional(v.object({})),
    })
      .index("organizationId", ["organizationId"])
      .index("certificateId", ["certificateId"])
      .index("verificationCode", ["verificationCode"])
      .index("status", ["status"]),

    participants: defineTable({
      name: v.string(),
      email: v.string(),
      organizationId: v.id("organizations"),
      metadata: v.optional(v.object({})),
      certificateCount: v.optional(v.number()),
    })
      .index("organizationId", ["organizationId"])
      .index("email", ["email"]),

    teams: defineTable({
      organizationId: v.id("organizations"),
      userId: v.id("users"),
      role: v.union(v.literal("owner"), v.literal("admin"), v.literal("editor"), v.literal("viewer")),
      invitedEmail: v.optional(v.string()),
      status: v.union(v.literal("active"), v.literal("pending"), v.literal("declined")),
    })
      .index("organizationId", ["organizationId"])
      .index("userId", ["userId"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
