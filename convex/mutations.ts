import { mutation } from "./_generated/server";
import { v } from "convex/values";

const STREAK_MULTIPLIERS = [
  { minDays: 30, multiplier: 2.0 },
  { minDays: 7, multiplier: 1.5 },
  { minDays: 3, multiplier: 1.2 },
  { minDays: 0, multiplier: 1.0 },
];

function getStreakMultiplier(streakDays: number): number {
  for (const tier of STREAK_MULTIPLIERS) {
    if (streakDays >= tier.minDays) {
      return tier.multiplier;
    }
  }
  return 1.0;
}

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

export const completeAction = mutation({
  args: {
    actionId: v.id("actions"),
  },
  handler: async (ctx, args) => {
    const action = await ctx.db.get(args.actionId);
    if (!action) throw new Error("Action not found");

    const today = getToday();

    // Check if already logged today
    const existingLog = await ctx.db
      .query("logs")
      .withIndex("by_action_and_date", (q) =>
        q.eq("actionId", args.actionId).eq("date", today)
      )
      .first();

    if (existingLog) throw new Error("Action already completed today");

    // Get streak for this stat
    const streak = await ctx.db
      .query("streaks")
      .withIndex("by_stat", (q) => q.eq("statId", action.statId))
      .first();

    const currentStreak = streak?.currentStreak ?? 0;
    const multiplier = getStreakMultiplier(currentStreak);
    const xpEarned = Math.round(action.xpValue * multiplier);

    // Log the action
    await ctx.db.insert("logs", {
      actionId: args.actionId,
      statId: action.statId,
      xpEarned,
      baseXp: action.xpValue,
      multiplier,
      completedAt: Date.now(),
      date: today,
    });

    // Update streak
    if (streak) {
      const lastActive = streak.lastActiveDate;
      let newStreak = currentStreak;

      if (lastActive !== today) {
        // First action for this stat today
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        if (lastActive === yesterdayStr) {
          newStreak = currentStreak + 1;
        } else if (lastActive !== today) {
          newStreak = 1; // Reset streak
        }

        await ctx.db.patch(streak._id, {
          currentStreak: newStreak,
          longestStreak: Math.max(streak.longestStreak, newStreak),
          lastActiveDate: today,
        });
      }
    }

    // Update profile
    const profile = await ctx.db.query("profile").first();
    if (profile) {
      const statId = action.statId as "cognition" | "body" | "discipline" | "creation";
      const newTotalXp = profile.totalXp + xpEarned;
      const newStatXp = profile.xpByStat[statId] + xpEarned;

      await ctx.db.patch(profile._id, {
        totalXp: newTotalXp,
        level: Math.floor(newTotalXp / 100),
        xpByStat: {
          ...profile.xpByStat,
          [statId]: newStatXp,
        },
        levelByStat: {
          ...profile.levelByStat,
          [statId]: Math.floor(newStatXp / 100),
        },
      });
    }

    return { xpEarned, multiplier };
  },
});

export const uncompleteAction = mutation({
  args: {
    actionId: v.id("actions"),
  },
  handler: async (ctx, args) => {
    const today = getToday();

    // Find today's log for this action
    const log = await ctx.db
      .query("logs")
      .withIndex("by_action_and_date", (q) =>
        q.eq("actionId", args.actionId).eq("date", today)
      )
      .first();

    if (!log) throw new Error("No log found for today");

    const action = await ctx.db.get(args.actionId);
    if (!action) throw new Error("Action not found");

    // Remove the log
    await ctx.db.delete(log._id);

    // Update profile (subtract XP)
    const profile = await ctx.db.query("profile").first();
    if (profile) {
      const statId = action.statId as "cognition" | "body" | "discipline" | "creation";
      const newTotalXp = Math.max(0, profile.totalXp - log.xpEarned);
      const newStatXp = Math.max(0, profile.xpByStat[statId] - log.xpEarned);

      await ctx.db.patch(profile._id, {
        totalXp: newTotalXp,
        level: Math.floor(newTotalXp / 100),
        xpByStat: {
          ...profile.xpByStat,
          [statId]: newStatXp,
        },
        levelByStat: {
          ...profile.levelByStat,
          [statId]: Math.floor(newStatXp / 100),
        },
      });
    }

    // Check if any logs remain for this stat today
    const remainingLogs = await ctx.db
      .query("logs")
      .withIndex("by_stat_and_date", (q) =>
        q.eq("statId", action.statId).eq("date", today)
      )
      .first();

    // If no logs remain for this stat today, revert streak
    if (!remainingLogs) {
      const streak = await ctx.db
        .query("streaks")
        .withIndex("by_stat", (q) => q.eq("statId", action.statId))
        .first();

      if (streak && streak.lastActiveDate === today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        await ctx.db.patch(streak._id, {
          currentStreak: Math.max(0, streak.currentStreak - 1),
          lastActiveDate: yesterdayStr,
        });
      }
    }

    return { xpRemoved: log.xpEarned };
  },
});

const VALID_STATS = ["cognition", "body", "discipline", "creation"];

export const createAction = mutation({
  args: {
    statId: v.string(),
    name: v.string(),
    xpValue: v.number(),
  },
  handler: async (ctx, args) => {
    if (!VALID_STATS.includes(args.statId)) {
      throw new Error("Invalid statId");
    }
    if (!args.name.trim()) {
      throw new Error("Action name cannot be empty");
    }
    if (args.xpValue <= 0) {
      throw new Error("XP value must be positive");
    }

    const today = getToday();

    // Get max sortOrder for this stat on today's date
    const existing = await ctx.db
      .query("actions")
      .withIndex("by_stat_and_date", (q) =>
        q.eq("statId", args.statId).eq("date", today)
      )
      .collect();
    const maxSort = existing.reduce((max, a) => Math.max(max, a.sortOrder), 0);

    const actionId = await ctx.db.insert("actions", {
      statId: args.statId,
      name: args.name.trim(),
      xpValue: args.xpValue,
      date: today,
      sortOrder: maxSort + 1,
    });

    return actionId;
  },
});

export const deleteAction = mutation({
  args: {
    actionId: v.id("actions"),
  },
  handler: async (ctx, args) => {
    const action = await ctx.db.get(args.actionId);
    if (!action) throw new Error("Action not found");

    const today = getToday();

    // Find and delete today's log for this action, reverse XP
    const todayLog = await ctx.db
      .query("logs")
      .withIndex("by_action_and_date", (q) =>
        q.eq("actionId", args.actionId).eq("date", today)
      )
      .first();

    if (todayLog) {
      const profile = await ctx.db.query("profile").first();
      if (profile) {
        const statId = action.statId as "cognition" | "body" | "discipline" | "creation";
        const newTotalXp = Math.max(0, profile.totalXp - todayLog.xpEarned);
        const newStatXp = Math.max(0, profile.xpByStat[statId] - todayLog.xpEarned);

        await ctx.db.patch(profile._id, {
          totalXp: newTotalXp,
          level: Math.floor(newTotalXp / 100),
          xpByStat: {
            ...profile.xpByStat,
            [statId]: newStatXp,
          },
          levelByStat: {
            ...profile.levelByStat,
            [statId]: Math.floor(newStatXp / 100),
          },
        });
      }

      await ctx.db.delete(todayLog._id);
    }

    // Delete the action itself
    await ctx.db.delete(args.actionId);
  },
});

export const updateSettings = mutation({
  args: {
    statNames: v.object({
      cognition: v.string(),
      body: v.string(),
      discipline: v.string(),
      creation: v.string(),
    }),
  },
  handler: async (ctx, args) => {
    const settings = await ctx.db.query("settings").first();

    if (!settings) {
      // Create default settings if they don't exist
      const settingsId = await ctx.db.insert("settings", {
        statNames: args.statNames,
        actionTemplates: {
          cognition: [],
          body: [],
          discipline: [],
          creation: [],
        },
        theme: "dark",
      });
      return settingsId;
    } else {
      // Update existing settings
      await ctx.db.patch(settings._id, {
        statNames: args.statNames,
      });
      return settings._id;
    }
  },
});

export const updateActionTemplates = mutation({
  args: {
    statId: v.string(),
    templates: v.array(v.object({ name: v.string(), xpValue: v.number() })),
  },
  handler: async (ctx, args) => {
    const VALID_STATS = ["cognition", "body", "discipline", "creation"];
    if (!VALID_STATS.includes(args.statId)) {
      throw new Error("Invalid statId");
    }

    const settings = await ctx.db.query("settings").first();

    if (!settings) {
      const settingsId = await ctx.db.insert("settings", {
        statNames: {
          cognition: "Cognition",
          body: "Body",
          discipline: "Discipline",
          creation: "Creation",
        },
        actionTemplates: {
          cognition: [],
          body: [],
          discipline: [],
          creation: [],
          [args.statId]: args.templates,
        },
        theme: "dark",
      });
      return settingsId;
    } else {
      await ctx.db.patch(settings._id, {
        actionTemplates: {
          ...settings.actionTemplates,
          [args.statId]: args.templates,
        },
      });
      return settings._id;
    }
  },
});
