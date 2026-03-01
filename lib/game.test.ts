import { describe, it, expect } from "vitest";
import { getStreakMultiplier, calculateLevel, getToday, isStreakActive } from "./game";

describe("getStreakMultiplier", () => {
  it("returns 1.0 for 0 days", () => {
    expect(getStreakMultiplier(0)).toBe(1.0);
  });
  it("returns 1.0 for 2 days", () => {
    expect(getStreakMultiplier(2)).toBe(1.0);
  });
  it("returns 1.2 for 3 days", () => {
    expect(getStreakMultiplier(3)).toBe(1.2);
  });
  it("returns 1.2 for 6 days", () => {
    expect(getStreakMultiplier(6)).toBe(1.2);
  });
  it("returns 1.5 for 7 days", () => {
    expect(getStreakMultiplier(7)).toBe(1.5);
  });
  it("returns 1.5 for 29 days", () => {
    expect(getStreakMultiplier(29)).toBe(1.5);
  });
  it("returns 2.0 for 30 days", () => {
    expect(getStreakMultiplier(30)).toBe(2.0);
  });
  it("returns 2.0 for 100 days", () => {
    expect(getStreakMultiplier(100)).toBe(2.0);
  });
});

describe("calculateLevel", () => {
  it("returns 0 for 0 XP", () => {
    expect(calculateLevel(0)).toBe(0);
  });
  it("returns 0 for 99 XP", () => {
    expect(calculateLevel(99)).toBe(0);
  });
  it("returns 1 for 100 XP", () => {
    expect(calculateLevel(100)).toBe(1);
  });
  it("returns 4 for 450 XP", () => {
    expect(calculateLevel(450)).toBe(4);
  });
  it("returns 12 for 1200 XP", () => {
    expect(calculateLevel(1200)).toBe(12);
  });
});

describe("getToday", () => {
  it("returns a YYYY-MM-DD string", () => {
    const today = getToday();
    expect(today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});

describe("isStreakActive", () => {
  it("returns true if lastActiveDate is today", () => {
    expect(isStreakActive(getToday(), getToday())).toBe(true);
  });
  it("returns true if lastActiveDate is yesterday", () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const dateStr = yesterday.toISOString().split("T")[0];
    expect(isStreakActive(dateStr, getToday())).toBe(true);
  });
  it("returns false if lastActiveDate is 2+ days ago", () => {
    const twoDaysAgo = new Date();
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);
    const dateStr = twoDaysAgo.toISOString().split("T")[0];
    expect(isStreakActive(dateStr, getToday())).toBe(false);
  });
  it("returns false for empty string", () => {
    expect(isStreakActive("", getToday())).toBe(false);
  });
});
