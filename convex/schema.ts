import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  actions: defineTable({
    statId: v.string(),
    name: v.string(),
    xpValue: v.number(),
    date: v.string(),
    sortOrder: v.number(),
  })
    .index("by_date", ["date"])
    .index("by_stat_and_date", ["statId", "date"]),

  logs: defineTable({
    actionId: v.id("actions"),
    statId: v.string(),
    xpEarned: v.number(),
    baseXp: v.number(),
    multiplier: v.number(),
    completedAt: v.number(),
    date: v.string(),
  })
    .index("by_date", ["date"])
    .index("by_action_and_date", ["actionId", "date"])
    .index("by_stat_and_date", ["statId", "date"]),

  streaks: defineTable({
    statId: v.string(),
    currentStreak: v.number(),
    longestStreak: v.number(),
    lastActiveDate: v.string(),
  }).index("by_stat", ["statId"]),

  profile: defineTable({
    totalXp: v.number(),
    level: v.number(),
    xpByStat: v.object({
      cognition: v.number(),
      body: v.number(),
      discipline: v.number(),
      creation: v.number(),
    }),
    levelByStat: v.object({
      cognition: v.number(),
      body: v.number(),
      discipline: v.number(),
      creation: v.number(),
    }),
  }),

  settings: defineTable({
    statNames: v.object({
      cognition: v.string(),
      body: v.string(),
      discipline: v.string(),
      creation: v.string(),
    }),
    actionTemplates: v.object({
      cognition: v.array(v.object({ name: v.string(), xpValue: v.number() })),
      body: v.array(v.object({ name: v.string(), xpValue: v.number() })),
      discipline: v.array(v.object({ name: v.string(), xpValue: v.number() })),
      creation: v.array(v.object({ name: v.string(), xpValue: v.number() })),
    }),
    theme: v.string(),
  }),
});
