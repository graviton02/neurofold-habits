"use client";

import { Doc } from "@/convex/_generated/dataModel";
import { getStreakMultiplier } from "@/lib/game";

interface CharacterWidgetProps {
  profile: Doc<"profile">;
  streaks: Doc<"streaks">[];
}

export function CharacterWidget({ profile, streaks }: CharacterWidgetProps) {
  const bestStreak = streaks.reduce(
    (best, s) => (s.currentStreak > best.currentStreak ? s : best),
    streaks[0]
  );
  const bestMultiplier = Math.max(
    ...streaks.map((s) => getStreakMultiplier(s.currentStreak))
  );

  return (
    <div className="pixel-border rounded-lg bg-white/5 p-4 flex flex-col items-center gap-3">
      {/* Avatar placeholder */}
      <div className="w-24 h-24 bg-white/10 rounded border-2 border-cyan-400/30 flex items-center justify-center">
        <span className="font-pixel text-2xl text-cyan-400">?</span>
      </div>
      <div className="text-center">
        <p className="font-pixel text-[10px] text-white/60">LEVEL</p>
        <p className="font-pixel text-2xl text-white">{profile.level}</p>
      </div>
      {bestStreak && bestStreak.currentStreak > 0 && (
        <div className="text-center">
          <p className="font-pixel text-[10px] text-white/40">BEST STREAK</p>
          <p className="font-mono-data text-sm text-orange-400">
            {bestStreak.currentStreak}d
          </p>
        </div>
      )}
      {bestMultiplier > 1.0 && (
        <div className="text-center">
          <p className="font-pixel text-[10px] text-white/40">MULTIPLIER</p>
          <p className="font-mono-data text-sm text-yellow-400">{bestMultiplier}x</p>
        </div>
      )}
    </div>
  );
}
