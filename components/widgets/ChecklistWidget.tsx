"use client";

import { useState, useRef, useEffect } from "react";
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
  onCreateAction: (statId: string, name: string, xpValue: number) => void;
  onDeleteAction: (actionId: Id<"actions">) => void;
}

export function ChecklistWidget({
  actions,
  completedActionIds,
  streaks,
  onComplete,
  onUncomplete,
  onCreateAction,
  onDeleteAction,
}: ChecklistWidgetProps) {
  const [toasts, setToasts] = useState<
    Array<{ id: string; xp: number; color: string }>
  >([]);
  const [addingToStat, setAddingToStat] = useState<string | null>(null);
  const [newActionName, setNewActionName] = useState("");
  const [newActionXp, setNewActionXp] = useState(5);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const streakMap = Object.fromEntries(streaks.map((s) => [s.statId, s]));

  useEffect(() => {
    if (addingToStat && nameInputRef.current) {
      nameInputRef.current.focus();
    }
  }, [addingToStat]);

  const handleAddSubmit = (statId: string) => {
    if (!newActionName.trim() || newActionXp <= 0) return;
    onCreateAction(statId, newActionName.trim(), newActionXp);
    setNewActionName("");
    setNewActionXp(5);
    setAddingToStat(null);
  };

  const handleAddCancel = () => {
    setNewActionName("");
    setNewActionXp(5);
    setAddingToStat(null);
  };

  return (
    <div className="pixel-border rounded-lg bg-white/5 p-5 h-full flex flex-col">
      <h2 className="font-pixel text-sm text-white/60 mb-5">DAILY CHECKLIST</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 flex-1 min-h-0 overflow-y-auto">
        {STATS.map((stat) => {
          const statActions = actions
            .filter((a) => a.statId === stat.id)
            .sort((a, b) => a.sortOrder - b.sortOrder);
          const streak = streakMap[stat.id];
          const multiplier = streak ? getStreakMultiplier(streak.currentStreak) : 1.0;

          return (
            <div key={stat.id}>
              <h3 className="font-pixel text-xs mb-3" style={{ color: stat.color }}>
                {stat.name.toUpperCase()}
              </h3>
              <div className="space-y-2.5">
                {statActions.map((action) => {
                  const isCompleted = completedActionIds.has(action._id);
                  const displayXp = Math.round(action.xpValue * multiplier);

                  return (
                    <div key={action._id} className="relative group flex items-center gap-1">
                      <label
                        className={`flex items-center gap-2 cursor-pointer flex-1 ${isCompleted ? "opacity-50" : ""}`}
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
                        <span className={`font-mono-data text-sm text-white/80 flex-1 ${isCompleted ? "line-through" : ""}`}>
                          {action.name}
                        </span>
                        <span className="font-mono-data text-xs" style={{ color: stat.color }}>
                          +{displayXp}
                        </span>
                      </label>
                      <button
                        onClick={() => onDeleteAction(action._id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-white/30 hover:text-red-400 font-mono-data text-xs px-1"
                        title="Delete action"
                      >
                        x
                      </button>
                      <XpToastContainer
                        toasts={toasts.filter((t) =>
                          t.id.startsWith(action._id)
                        )}
                      />
                    </div>
                  );
                })}
              </div>

              {/* Inline add form */}
              {addingToStat === stat.id ? (
                <div className="mt-2 space-y-1.5">
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={newActionName}
                    onChange={(e) => setNewActionName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddSubmit(stat.id);
                      if (e.key === "Escape") handleAddCancel();
                    }}
                    placeholder="Action name"
                    className="w-full bg-black/40 text-white/80 font-mono-data text-sm px-2 py-1.5 rounded border outline-none focus:border-opacity-100 border-opacity-50"
                    style={{ borderColor: stat.color }}
                  />
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      value={newActionXp}
                      onChange={(e) => setNewActionXp(Number(e.target.value))}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddSubmit(stat.id);
                        if (e.key === "Escape") handleAddCancel();
                      }}
                      min={1}
                      className="w-16 bg-black/40 text-white/80 font-mono-data text-sm px-2 py-1.5 rounded border outline-none focus:border-opacity-100 border-opacity-50"
                      style={{ borderColor: stat.color }}
                    />
                    <span className="font-mono-data text-xs text-white/40">XP</span>
                    <div className="flex-1" />
                    <button
                      onClick={() => handleAddSubmit(stat.id)}
                      className="font-pixel text-xs px-2 py-0.5 rounded hover:brightness-125"
                      style={{ color: stat.color }}
                    >
                      ADD
                    </button>
                    <button
                      onClick={handleAddCancel}
                      className="font-pixel text-xs text-white/40 hover:text-white/60 px-2 py-0.5"
                    >
                      ESC
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setAddingToStat(stat.id);
                    setNewActionName("");
                    setNewActionXp(5);
                  }}
                  className="mt-3 font-pixel text-xs opacity-40 hover:opacity-80 transition-opacity"
                  style={{ color: stat.color }}
                >
                  + ADD
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
