import { mutation } from "./_generated/server";

export const seedActions = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.db.query("actions").first();
    if (existing) return "Already seeded";

    const actions = [
      // Cognition
      { statId: "cognition", name: "90 min deep work", xpValue: 10, isDaily: true, sortOrder: 0 },
      { statId: "cognition", name: "Study advanced concept", xpValue: 8, isDaily: true, sortOrder: 1 },
      { statId: "cognition", name: "Build feature", xpValue: 15, isDaily: true, sortOrder: 2 },
      // Body
      { statId: "body", name: "Run / lift / swim", xpValue: 10, isDaily: true, sortOrder: 0 },
      { statId: "body", name: "Mobility session", xpValue: 5, isDaily: true, sortOrder: 1 },
      { statId: "body", name: "7+ hrs sleep", xpValue: 8, isDaily: true, sortOrder: 2 },
      // Discipline
      { statId: "discipline", name: "No social media during work", xpValue: 5, isDaily: true, sortOrder: 0 },
      { statId: "discipline", name: "No nicotine relapse", xpValue: 10, isDaily: true, sortOrder: 1 },
      { statId: "discipline", name: "Cold exposure", xpValue: 5, isDaily: true, sortOrder: 2 },
      // Creation
      { statId: "creation", name: "Ship feature publicly", xpValue: 20, isDaily: true, sortOrder: 0 },
      { statId: "creation", name: "Publish insight post", xpValue: 15, isDaily: true, sortOrder: 1 },
      { statId: "creation", name: "Complete prototype milestone", xpValue: 30, isDaily: true, sortOrder: 2 },
    ];

    for (const action of actions) {
      await ctx.db.insert("actions", action);
    }

    // Seed profile
    const zeroStats = { cognition: 0, body: 0, discipline: 0, creation: 0 };
    await ctx.db.insert("profile", {
      totalXp: 0,
      level: 0,
      xpByStat: { ...zeroStats },
      levelByStat: { ...zeroStats },
    });

    // Seed streaks
    for (const statId of ["cognition", "body", "discipline", "creation"]) {
      await ctx.db.insert("streaks", {
        statId,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: "",
      });
    }

    return "Seeded successfully";
  },
});
