export const STATS = [
  { id: "cognition", name: "Cognition", color: "#00FFFF", icon: "brain" },
  { id: "body", name: "Body", color: "#00FF00", icon: "dumbbell" },
  { id: "discipline", name: "Discipline", color: "#FFD700", icon: "shield" },
  { id: "creation", name: "Creation", color: "#FF6600", icon: "hammer" },
] as const;

export type StatId = (typeof STATS)[number]["id"];

export const STAT_MAP = Object.fromEntries(
  STATS.map((s) => [s.id, s])
) as Record<StatId, (typeof STATS)[number]>;

export const XP_PER_LEVEL = 100;

export const STREAK_MULTIPLIERS = [
  { minDays: 30, multiplier: 2.0 },
  { minDays: 7, multiplier: 1.5 },
  { minDays: 3, multiplier: 1.2 },
  { minDays: 0, multiplier: 1.0 },
] as const;
