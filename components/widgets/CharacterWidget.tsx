"use client";

import Image from "next/image";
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
    <div className="pixel-border rounded-lg bg-white/5 flex flex-col items-center h-full">
      {/* Avatar area */}
      <div className="relative overflow-hidden w-full flex items-center justify-center p-6 flex-1 min-h-0">
        <Image
          src="/sprites/avatar.png"
          alt="Character"
          width={160}
          height={160}
          unoptimized
          style={{ imageRendering: "pixelated" }}
          className="w-40 h-40"
        />
      </div>
      {/* Stats below shader */}
      <div className="flex flex-col items-center gap-3 p-5 w-full">
        <div className="text-center">
          <p className="font-pixel text-xs text-white/60">LEVEL</p>
          <p className="font-pixel text-3xl text-white">{profile.level}</p>
        </div>
        {bestStreak && bestStreak.currentStreak > 0 && (
          <div className="text-center">
            <p className="font-pixel text-xs text-white/40">BEST STREAK</p>
            <p className="font-mono-data text-base text-orange-400">
              {bestStreak.currentStreak}d
            </p>
          </div>
        )}
        {bestMultiplier > 1.0 && (
          <div className="text-center">
            <p className="font-pixel text-xs text-white/40">MULTIPLIER</p>
            <p className="font-mono-data text-base text-yellow-400">{bestMultiplier}x</p>
          </div>
        )}
      </div>
    </div>
  );
}
