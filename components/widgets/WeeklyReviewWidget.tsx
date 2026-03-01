"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { STATS } from "@/lib/constants";

function getWeekRange(): { startDate: string; endDate: string } {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return {
    startDate: monday.toISOString().split("T")[0],
    endDate: sunday.toISOString().split("T")[0],
  };
}

export function WeeklyReviewWidget() {
  const [isExpanded, setIsExpanded] = useState(false);
  const { startDate, endDate } = getWeekRange();
  const weekLogs = useQuery(api.queries.getWeekLogs, { startDate, endDate });

  if (!weekLogs) return null;

  const totalXp = weekLogs.reduce((sum, log) => sum + log.xpEarned, 0);
  const uniqueDays = new Set(weekLogs.map((log) => log.date)).size;
  const avgPerDay = uniqueDays > 0 ? Math.round(totalXp / uniqueDays) : 0;

  const xpByStat: Record<string, number> = {};
  for (const log of weekLogs) {
    xpByStat[log.statId] = (xpByStat[log.statId] || 0) + log.xpEarned;
  }

  const topStatId = Object.entries(xpByStat).sort(([, a], [, b]) => b - a)[0]?.[0];
  const topStat = STATS.find((s) => s.id === topStatId);

  return (
    <div className="pixel-border rounded-lg bg-white/5 p-4">
      <button onClick={() => setIsExpanded(!isExpanded)} className="w-full flex items-center justify-between">
        <h2 className="font-pixel text-xs text-white/60">WEEKLY REVIEW</h2>
        <span className="font-pixel text-xs text-white/40">{isExpanded ? "\u25B4" : "\u25BE"}</span>
      </button>
      <div className="flex gap-6 mt-3 font-mono-data text-xs">
        <span className="text-white/80">+{totalXp} XP this week</span>
        {topStat && <span style={{ color: topStat.color }}>Top: {topStat.name}</span>}
        <span className="text-white/40">Avg: {avgPerDay}/day</span>
      </div>
      {isExpanded && (
        <div className="mt-4 space-y-2">
          {STATS.map((stat) => {
            const statXp = xpByStat[stat.id] || 0;
            const pct = totalXp > 0 ? Math.round((statXp / totalXp) * 100) : 0;
            return (
              <div key={stat.id} className="flex items-center gap-3">
                <span className="font-pixel text-[10px] w-24" style={{ color: stat.color }}>{stat.name}</span>
                <div className="flex-1 h-3 bg-white/5 rounded-sm overflow-hidden">
                  <div className="h-full" style={{ width: `${pct}%`, backgroundColor: stat.color }} />
                </div>
                <span className="font-mono-data text-[10px] text-white/40 w-16 text-right">{statXp} XP ({pct}%)</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
