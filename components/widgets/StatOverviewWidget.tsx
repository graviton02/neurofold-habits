"use client";

import { Doc } from "@/convex/_generated/dataModel";
import { STATS, XP_PER_LEVEL } from "@/lib/constants";
import { getStreakMultiplier, xpInCurrentLevel } from "@/lib/game";

interface StatOverviewWidgetProps {
  profile: Doc<"profile">;
  streaks: Doc<"streaks">[];
}

export function StatOverviewWidget({ profile, streaks }: StatOverviewWidgetProps) {
  const streakMap = Object.fromEntries(streaks.map((s) => [s.statId, s]));

  return (
    <div className="pixel-border rounded-lg bg-white/5 p-4">
      <h2 className="font-pixel text-xs text-white/60 mb-4">STAT OVERVIEW</h2>
      <div className="space-y-3">
        {STATS.map((stat) => {
          const statId = stat.id as keyof typeof profile.xpByStat;
          const xp = profile.xpByStat[statId];
          const level = profile.levelByStat[statId];
          const progressXp = xpInCurrentLevel(xp);
          const progressPct = (progressXp / XP_PER_LEVEL) * 100;
          const streak = streakMap[stat.id];
          const multiplier = streak ? getStreakMultiplier(streak.currentStreak) : 1.0;

          return (
            <div key={stat.id} className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span className="font-pixel text-[10px] w-20 sm:w-24 truncate" style={{ color: stat.color }}>
                {stat.name}
              </span>
              <span className="font-mono-data text-xs text-white/60 w-10 sm:w-12">Lv {level}</span>
              <div className="flex-1 min-w-[80px] h-4 bg-white/5 rounded-sm overflow-hidden pixel-border">
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${progressPct}%`,
                    backgroundColor: stat.color,
                    imageRendering: "pixelated",
                  }}
                />
              </div>
              <span className="font-mono-data text-xs text-white/40 w-14 sm:w-16 text-right">{xp} XP</span>
              {streak && streak.currentStreak > 0 && (
                <span className="hidden sm:inline font-mono-data text-[10px] text-orange-400 w-20 text-right">
                  {streak.currentStreak}d ({multiplier}x)
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
