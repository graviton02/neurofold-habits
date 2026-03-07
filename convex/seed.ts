import { mutation } from "./_generated/server";

export const seedActions = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.db.query("profile").first();
    if (existing) return "Already seeded";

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
