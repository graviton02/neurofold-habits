import { STREAK_MULTIPLIERS, XP_PER_LEVEL } from "./constants";

export function getStreakMultiplier(streakDays: number): number {
  for (const tier of STREAK_MULTIPLIERS) {
    if (streakDays >= tier.minDays) {
      return tier.multiplier;
    }
  }
  return 1.0;
}

export function calculateLevel(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL);
}

export function xpInCurrentLevel(xp: number): number {
  return xp % XP_PER_LEVEL;
}

export function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

export function isStreakActive(lastActiveDate: string, today: string): boolean {
  if (!lastActiveDate) return false;
  if (lastActiveDate === today) return true;

  const last = new Date(lastActiveDate + "T00:00:00");
  const now = new Date(today + "T00:00:00");
  const diffMs = now.getTime() - last.getTime();
  const diffDays = diffMs / (1000 * 60 * 60 * 24);

  return diffDays === 1;
}
