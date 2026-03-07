import { query } from "./_generated/server";
import { v } from "convex/values";

export const getProfile = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("profile").first();
  },
});

export const getActions = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("actions")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .collect();
  },
});

export const getStreaks = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("streaks").collect();
  },
});

export const getTodayLogs = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("logs")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .collect();
  },
});

export const getWeekLogs = query({
  args: { startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    const allLogs = await ctx.db.query("logs").withIndex("by_date").collect();
    return allLogs.filter(
      (log) => log.date >= args.startDate && log.date <= args.endDate
    );
  },
});

export const getSettings = query({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.db.query("settings").first();
    if (!settings) {
      // Return default settings if none exist
      return {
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
        },
        theme: "dark",
      };
    }
    return settings;
  },
});
