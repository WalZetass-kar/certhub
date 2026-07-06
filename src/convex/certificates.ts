import { v } from "convex/values";
import { mutation, query, action } from "./_generated/server";
import { api } from "./_generated/api";
import { getCurrentUser } from "./users";

// List certificates for an organization
export const list = query({
  args: {
    organizationId: v.id("organizations"),
    search: v.optional(v.string()),
    status: v.optional(v.string()),
    limit: v.optional(v.number()),
    cursor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    let certificates = await ctx.db
      .query("certificates")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .order("desc")
      .collect();

    if (args.search) {
      const q = args.search.toLowerCase();
      certificates = certificates.filter(
        (c: any) =>
          c.recipientName.toLowerCase().includes(q) ||
          c.certificateId.toLowerCase().includes(q) ||
          c.eventName.toLowerCase().includes(q)
      );
    }

    if (args.status) {
      certificates = certificates.filter((c: any) => c.status === args.status);
    }

    return certificates;
  },
});

// Get single certificate
export const get = query({
  args: { id: v.id("certificates") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

// Get certificate by verification code
export const getByVerificationCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const certs = await ctx.db
      .query("certificates")
      .withIndex("verificationCode", (q) => q.eq("verificationCode", args.code))
      .collect();
    return certs[0] || null;
  },
});

// Verify a certificate
export const verifyCertificate = mutation({
  args: { certificateId: v.string() },
  handler: async (ctx, args) => {
    const certs = await ctx.db
      .query("certificates")
      .withIndex("certificateId", (q) => q.eq("certificateId", args.certificateId))
      .collect();
    
    const cert = certs[0];
    if (!cert) return { valid: false, certificate: null };

    if (cert.status === "issued") {
      await ctx.db.patch(cert._id, { status: "verified" });
    }

    return { valid: true, certificate: { ...cert, status: cert.status === "issued" ? "verified" : cert.status } };
  },
});

// Create certificate
export const create = mutation({
  args: {
    recipientName: v.string(),
    recipientEmail: v.optional(v.string()),
    eventName: v.string(),
    description: v.optional(v.string()),
    issueDate: v.string(),
    organizationId: v.id("organizations"),
    templateId: v.id("templates"),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const certificateId = `CID-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const verificationCode = `VER-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;

    const certId = await ctx.db.insert("certificates", {
      certificateId,
      recipientName: args.recipientName,
      recipientEmail: args.recipientEmail,
      eventName: args.eventName,
      description: args.description,
      issueDate: args.issueDate,
      organizationId: args.organizationId,
      templateId: args.templateId,
      status: "draft",
      verificationCode,
    });

    return { _id: certId, certificateId, verificationCode };
  },
});

// Update certificate
export const update = mutation({
  args: {
    id: v.id("certificates"),
    recipientName: v.optional(v.string()),
    recipientEmail: v.optional(v.string()),
    eventName: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(v.union(v.literal("draft"), v.literal("issued"), v.literal("verified"), v.literal("expired"))),
  },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const { id, ...fields } = args;
    await ctx.db.patch(id, fields);
  },
});

// Issue certificate
export const issue = mutation({
  args: { id: v.id("certificates") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    const cert = await ctx.db.get(args.id);
    if (!cert) throw new Error("Certificate not found");
    if (cert.status !== "draft") throw new Error("Can only issue draft certificates");

    await ctx.db.patch(args.id, { 
      status: "issued",
      issueDate: new Date().toISOString().split("T")[0],
    });
  },
});

// Issue multiple certificates (bulk)
export const bulkIssue = mutation({
  args: { ids: v.array(v.id("certificates")) },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");

    for (const id of args.ids) {
      const cert = await ctx.db.get(id);
      if (cert && cert.status === "draft") {
        await ctx.db.patch(id, { 
          status: "issued",
          issueDate: new Date().toISOString().split("T")[0],
        });
      }
    }
  },
});

// Delete certificate
export const remove = mutation({
  args: { id: v.id("certificates") },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");
    await ctx.db.delete(args.id);
  },
});

// Bulk delete
export const bulkRemove = mutation({
  args: { ids: v.array(v.id("certificates")) },
  handler: async (ctx, args) => {
    const user = await getCurrentUser(ctx);
    if (!user) throw new Error("Not authenticated");
    for (const id of args.ids) {
      await ctx.db.delete(id);
    }
  },
});

// Get stats
export const stats = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    const all = await ctx.db
      .query("certificates")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .collect();

    return {
      total: all.length,
      issued: all.filter((c: any) => c.status === "issued").length,
      verified: all.filter((c: any) => c.status === "verified").length,
      draft: all.filter((c: any) => c.status === "draft").length,
      expired: all.filter((c: any) => c.status === "expired").length,
    };
  },
});

// Get recent certificates
export const recent = query({
  args: { 
    organizationId: v.id("organizations"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 10;
    return await ctx.db
      .query("certificates")
      .withIndex("organizationId", (q) => q.eq("organizationId", args.organizationId))
      .order("desc")
      .take(limit);
  },
});

// Send certificate via email
export const sendEmail = action({
  args: { 
    certificateId: v.id("certificates"),
    recipientEmail: v.string(),
    recipientName: v.string(),
    certificateLink: v.string(),
  },
  handler: async (ctx, args) => {
    try {
      const mod = await import("@vly-ai/integrations");
      const integrations = mod.createVlyIntegrations({
        deploymentToken: process.env.VLY_INTEGRATION_KEY || "",
      });

      const result = await integrations.email.send({
        to: args.recipientEmail,
        subject: `Your Certificate from CertHub - ${args.recipientName}`,
        html: `
          <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 24px;">
            <div style="text-align: center; margin-bottom: 32px;">
              <div style="width: 48px; height: 48px; background: #7A0C12; border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 16px;">
                <span style="color: white; font-weight: 700; font-size: 20px;">C</span>
              </div>
              <h1 style="font-size: 24px; color: #0A0A0A; margin: 0;">Your Certificate is Ready!</h1>
            </div>
            <p style="color: #52525B; line-height: 1.6; margin-bottom: 24px;">
              Hi <strong>${args.recipientName}</strong>,<br/><br/>
              Your certificate has been issued. You can view and download it using the link below.
            </p>
            <div style="text-align: center; margin-bottom: 32px;">
              <a href="${args.certificateLink}" 
                 style="display: inline-block; padding: 14px 32px; background: #7A0C12; color: white; text-decoration: none; border-radius: 12px; font-weight: 500;">
                View Certificate
              </a>
            </div>
            <p style="color: #A1A1AA; font-size: 14px; text-align: center;">
              This certificate can be verified at any time using the unique ID.<br/>
              Powered by <strong>CertHub</strong>
            </p>
          </div>
        `,
      });

      return result;
    } catch (error: any) {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  },
});
