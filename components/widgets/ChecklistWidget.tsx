"use client";

import { useState } from "react";
import { Doc, Id } from "@/convex/_generated/dataModel";
import { STATS } from "@/lib/constants";
import { getStreakMultiplier } from "@/lib/game";
import { XpToastContainer } from "../XpToast";

interface ChecklistWidgetProps {
  actions: Doc<"actions">[];
  completedActionIds: Set<string>;
  streaks: Doc<"streaks">[];
  onComplete: (actionId: Id<"actions">) => void;
  onUncomplete: (actionId: Id<"actions">) => void;
}

export function ChecklistWidget({
  actions,
  completedActionIds,
  streaks,
  onComplete,
  onUncomplete,
}: ChecklistWidgetProps) {
  const [toasts, setToasts] = useState<
    Array<{ id: string; xp: number; color: string }>
  >([]);
  const streakMap = Object.fromEntries(streaks.map((s) => [s.statId, s]));

  return (
    <div className="pixel-border rounded-lg bg-white/5 p-4">
      <h2 className="font-pixel text-xs text-white/60 mb-4">DAILY CHECKLIST</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {STATS.map((stat) => {
          const statActions = actions
            .filter((a) => a.statId === stat.id && a.isDaily)
            .sort((a, b) => a.sortOrder - b.sortOrder);
          const streak = streakMap[stat.id];
          const multiplier = streak ? getStreakMultiplier(streak.currentStreak) : 1.0;

          return (
            <div key={stat.id}>
              <h3 className="font-pixel text-[10px] mb-2" style={{ color: stat.color }}>
                {stat.name.toUpperCase()}
              </h3>
              <div className="space-y-1.5">
                {statActions.map((action) => {
                  const isCompleted = completedActionIds.has(action._id);
                  const displayXp = Math.round(action.xpValue * multiplier);

                  return (
                    <div key={action._id} className="relative">
                      <label
                        className={`flex items-center gap-2 cursor-pointer group ${isCompleted ? "opacity-50" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={isCompleted}
                          onChange={() => {
                            if (isCompleted) {
                              onUncomplete(action._id);
                            } else {
                              onComplete(action._id);
                              const toastId = `${action._id}-${Date.now()}`;
                              setToasts((prev) => [
                                ...prev,
                                { id: toastId, xp: displayXp, color: stat.color },
                              ]);
                              setTimeout(() => {
                                setToasts((prev) =>
                                  prev.filter((t) => t.id !== toastId)
                                );
                              }, 1000);
                            }
                          }}
                          className="accent-current"
                          style={{ accentColor: stat.color } as React.CSSProperties}
                        />
                        <span className={`font-mono-data text-xs text-white/80 flex-1 ${isCompleted ? "line-through" : ""}`}>
                          {action.name}
                        </span>
                        <span className="font-mono-data text-[10px]" style={{ color: stat.color }}>
                          +{displayXp}
                        </span>
                      </label>
                      <XpToastContainer
                        toasts={toasts.filter((t) =>
                          t.id.startsWith(action._id)
                        )}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
