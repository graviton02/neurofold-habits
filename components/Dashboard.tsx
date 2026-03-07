"use client";

import { useQuery, useMutation } from "convex/react";
import Link from "next/link";
import { api } from "@/convex/_generated/api";
import { getToday } from "@/lib/game";
import { CharacterWidget } from "./widgets/CharacterWidget";
import { ChecklistWidget } from "./widgets/ChecklistWidget";
import { StatOverviewWidget } from "./widgets/StatOverviewWidget";
import { WeeklyReviewWidget } from "./widgets/WeeklyReviewWidget";

export function Dashboard() {
  const profile = useQuery(api.queries.getProfile);
  const actions = useQuery(api.queries.getActions, { date: getToday() });
  const streaks = useQuery(api.queries.getStreaks);
  const todayLogs = useQuery(api.queries.getTodayLogs, { date: getToday() });

  const completeAction = useMutation(api.mutations.completeAction);
  const uncompleteAction = useMutation(api.mutations.uncompleteAction);
  const createAction = useMutation(api.mutations.createAction);
  const deleteAction = useMutation(api.mutations.deleteAction);

  if (!profile || !actions || !streaks || todayLogs === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="font-pixel text-sm text-cyan-400 animate-pulse">
          LOADING NEURAL MATRIX...
        </p>
      </div>
    );
  }

  const completedActionIds = new Set(todayLogs.map((log) => log.actionId));

  return (
    <div className="crt-overlay h-screen flex flex-col overflow-y-auto p-4 md:p-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-6">
        <h1 className="font-pixel text-base sm:text-lg md:text-xl text-cyan-400">NEUROFOLD</h1>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="font-pixel text-[10px] sm:text-xs text-white/80 flex-1 sm:flex-initial">
            Level {profile.level} • {profile.totalXp.toLocaleString()} XP
          </div>
          <Link
            href="/settings"
            className="font-pixel text-[10px] sm:text-xs px-2 py-1 border-2 border-white/20 text-white/60 hover:border-cyan-400 hover:text-cyan-400 transition-all"
          >
            [⚙]
          </Link>
        </div>
      </header>

      {/* Command Center Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] lg:grid-rows-[1fr_auto_auto] flex-1 min-h-0 gap-4">
        <CharacterWidget profile={profile} streaks={streaks} />
        <ChecklistWidget
          actions={actions}
          completedActionIds={completedActionIds}
          streaks={streaks}
          onComplete={(actionId) => completeAction({ actionId })}
          onUncomplete={(actionId) => uncompleteAction({ actionId })}
          onCreateAction={(statId, name, xpValue) =>
            createAction({ statId, name, xpValue })
          }
          onDeleteAction={(actionId) => deleteAction({ actionId })}
        />
        <div className="lg:col-span-2">
          <StatOverviewWidget profile={profile} streaks={streaks} />
        </div>
        <div className="lg:col-span-2">
          <WeeklyReviewWidget />
        </div>
      </div>
    </div>
  );
}
