import { mutation } from "./_generated/server";

export const seed = mutation({
  handler: async (ctx) => {
    // Check if seed already exists
    const existing = await ctx.db.query("organizations").collect();
    if (existing.length > 0) return { seeded: false, message: "Data already exists" };

    // Create organization
    const orgId = await ctx.db.insert("organizations", {
      name: "Tech Academy Indonesia",
      slug: "tech-academy",
      address: "Jl. Sudirman No. 123, Jakarta",
      website: "https://techacademy.id",
      email: "info@techacademy.id",
      contactPerson: "Admin CertHub",
      plan: "pro",
      certificateCount: 0,
      verifiedCount: 0,
    });

    // Create templates
    const templateData = [
      { name: "Professional Certificate", category: "Corporate", description: "Standard professional certificate template", isPremium: false },
      { name: "Academic Achievement", category: "Academic", description: "For academic achievements and awards", isPremium: false },
      { name: "Workshop Completion", category: "Workshop", description: "Workshop participation certificate", isPremium: false },
      { name: "Seminar Participation", category: "Event", description: "Seminar attendance certificate", isPremium: true },
      { name: "Training Certificate", category: "Training", description: "Training completion certificate", isPremium: false },
      { name: "Graduation Diploma", category: "Academic", description: "Graduation diploma template", isPremium: true },
      { name: "Corporate Award", category: "Corporate", description: "Employee recognition award", isPremium: false },
      { name: "Tech Summit Badge", category: "Event", description: "Tech event participation badge", isPremium: true },
    ];

    const templateIds: string[] = [];
    for (const t of templateData) {
      const id = await ctx.db.insert("templates", {
        name: t.name,
        category: t.category,
        description: t.description,
        organizationId: orgId,
        isPremium: t.isPremium,
        isFavorite: false,
        usageCount: Math.floor(Math.random() * 200) + 20,
        elements: [
          { type: "text", x: 100, y: 80, width: 500, height: 60, fontSize: 32, fontFamily: "Plus Jakarta Sans", fontWeight: "700", color: "#1a1a1a", content: "CERTIFICATE OF COMPLETION" },
          { type: "text", x: 100, y: 160, width: 500, height: 30, fontSize: 14, fontFamily: "Inter", color: "#666", content: "This is to certify that" },
          { type: "text", x: 100, y: 200, width: 500, height: 50, fontSize: 26, fontFamily: "Plus Jakarta Sans", fontWeight: "600", color: "#7A0C12", content: "{recipient_name}" },
          { type: "text", x: 100, y: 260, width: 500, height: 40, fontSize: 14, fontFamily: "Inter", color: "#444", content: "has successfully completed the {event_name}" },
          { type: "text", x: 100, y: 320, width: 500, height: 20, fontSize: 12, fontFamily: "Inter", color: "#888", content: "Issued on: {issue_date}" },
          { type: "qr", x: 550, y: 50, width: 60, height: 60, content: "{verification_url}" },
        ],
      });
      templateIds.push(id);
    }

    // Create participants
    const participantNames = [
      "Alex Johnson", "Sarah Chen", "Marcus Rivera", "Emily Watson",
      "James Kim", "Lisa Park", "David Brown", "Anna Martinez",
      "Michael Wong", "Jessica Taylor", "Ryan Cooper", "Sophie Martin",
      "Daniel Lee", "Olivia Wilson", "Ethan Davis", "Isabella Garcia",
    ];

    const participantIds: string[] = [];
    for (const name of participantNames) {
      const email = `${name.toLowerCase().replace(" ", ".")}@example.com`;
      const id = await ctx.db.insert("participants", {
        name,
        email,
        organizationId: orgId,
        certificateCount: Math.floor(Math.random() * 5),
      });
      participantIds.push(id);
    }

    // Create certificates
    const events = [
      "Web Development Workshop", "Data Science Seminar", "Leadership Training",
      "Tech Summit 2026", "Design Workshop", "Python Bootcamp",
      "Project Management", "Cloud Computing", "AI Fundamentals",
      "Digital Marketing", "UI/UX Design", "Mobile Development",
    ];

    const statuses = ["issued", "verified", "draft", "expired"] as const;
    const issueDates = [
      "2026-06-15", "2026-06-14", "2026-06-12", "2026-06-10",
      "2026-06-08", "2026-06-05", "2026-06-03", "2026-06-01",
      "2026-05-28", "2026-05-25", "2026-05-20", "2026-05-15",
    ];

    const certificateIds: string[] = [];
    for (let i = 0; i < 24; i++) {
      const certIdStr = `CID-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const verCode = `VER-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
      
      const id = await ctx.db.insert("certificates", {
        certificateId: certIdStr,
        recipientName: participantNames[i % participantNames.length],
        recipientEmail: `${participantNames[i % participantNames.length].toLowerCase().replace(" ", ".")}@example.com`,
        eventName: events[i % events.length],
        description: `Certificate of completion for ${events[i % events.length]}`,
        issueDate: issueDates[i % issueDates.length],
        organizationId: orgId,
        templateId: templateIds[i % templateIds.length] as any,
        status: statuses[i % statuses.length],
        verificationCode: verCode,
      });
      certificateIds.push(id);
    }

    // Update org counts
    await ctx.db.patch(orgId, {
      certificateCount: certificateIds.length,
      verifiedCount: certificateIds.filter((_, i) => statuses[i % statuses.length] === "verified").length,
    });

    return {
      seeded: true,
      message: "Demo data created successfully!",
      stats: {
        organization: "Tech Academy Indonesia",
        templates: templateData.length,
        participants: participantNames.length,
        certificates: certificateIds.length,
      },
    };
  },
});
