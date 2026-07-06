import { v } from "convex/values";
import { action, mutation } from "./_generated/server";
import { api } from "./_generated/api";
import { Doc } from "./_generated/dataModel";

export const generatePdf = action({
  args: {
    certificateId: v.id("certificates"),
  },
  handler: async (ctx, args) => {
    const cert = await ctx.runQuery(api.certificates.get, { id: args.certificateId });
    if (!cert) throw new Error("Certificate not found");
    const c = cert as Doc<"certificates">;

    const org: any = await ctx.runQuery(api.organizations.get, { id: c.organizationId });
    const template: any = await ctx.runQuery(api.templates.get, { id: c.templateId });

    const pdfContent: string = `
      CERTHUB CERTIFICATE
      ===================
      
      Certificate ID: ${c.certificateId}
      Verification Code: ${c.verificationCode}
      
      ${(template as any)?.name || "Certificate"}
      
      This is to certify that
      
      ${c.recipientName}
      
      has successfully completed
      
      ${c.eventName}
      
      ${c.description || ""}
      
      Issued on: ${c.issueDate}
      
      ${(org as any)?.name || ""}
      
      Verify this certificate: ${process.env.CONVEX_SITE_URL}/verify/${c.certificateId}
    `;

    return {
      success: true,
      certificateId: c.certificateId,
      recipientName: c.recipientName,
      data: btoa(unescape(encodeURIComponent(pdfContent))),
      type: "text/plain",
    };
  },
});

export const bulkGenerate = action({
  args: {
    certificateIds: v.array(v.id("certificates")),
  },
  handler: async (ctx, args) => {
    const results: Array<{ id: string; success: boolean; error?: string }> = [];
    
    for (const id of args.certificateIds) {
      try {
        await ctx.runAction(api.generate.generatePdf, { certificateId: id });
        results.push({ id, success: true });
      } catch (error: any) {
        results.push({ id, success: false, error: String(error) });
      }
    }

    return results;
  },
});

export const createGenerationTask = mutation({
  args: {
    certificateIds: v.array(v.id("certificates")),
  },
  handler: async (ctx, args) => {
    for (const id of args.certificateIds) {
      const cert = await ctx.db.get(id);
      if (cert && cert.status === "draft") {
        await ctx.db.patch(id, { status: "issued" });
      }
    }
    return { generated: args.certificateIds.length };
  },
});
