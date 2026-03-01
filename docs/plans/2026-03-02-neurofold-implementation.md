# NeuroFold Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a retro pixel-art gamification web app where you level up a character by completing daily habits across 4 stats (Cognition, Body, Discipline, Creation) with streak-based XP multipliers.

**Architecture:** Next.js App Router with Convex as the real-time backend. Single-page command-center grid dashboard with 4 widgets: Character, Daily Checklist (4 stat buckets), Stat Overview, and Weekly Review. No auth — single user for v1.

**Tech Stack:** Next.js 15 (App Router), Convex, Tailwind CSS v4, shadcn/ui, Motion (formerly Framer Motion), Recharts, Press Start 2P font

**Design Doc:** `docs/plans/2026-03-02-neurofold-design.md`

---

## Task 1: Project Scaffolding

**Files:**
- Create: entire project structure via CLI tools
- Modify: `app/layout.tsx`, `app/globals.css`, `app/page.tsx`
- Create: `app/ConvexClientProvider.tsx`

**Step 1: Initialize Next.js project**

Run from `/Users/graviton02/Development/NeuroFold`:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --import-alias "@/*"
```

When prompted:
- TypeScript: Yes
- ESLint: Yes
- Tailwind CSS: Yes
- `src/` directory: No
- App Router: Yes
- Turbopack: Yes
- Import alias: `@/*`

**Step 2: Install Convex**

```bash
npm install convex
```

**Step 3: Initialize Convex dev environment**

```bash
npx convex dev --once
```

This creates the `convex/` directory and `.env.local` with `NEXT_PUBLIC_CONVEX_URL`. Follow the prompts to create/link a Convex project named `neurofold`.

**Step 4: Install additional dependencies**

```bash
npm install motion recharts
```

**Step 5: Initialize shadcn/ui**

```bash
npx shadcn@latest init
```

When prompted, pick "Neutral" as base color, "Next.js" as framework.

**Step 6: Add shadcn components we'll need**

```bash
npx shadcn@latest add card button checkbox badge collapsible tooltip
```

**Step 7: Create Convex client provider**

Create `app/ConvexClientProvider.tsx`:

```tsx
"use client";

import { ConvexProvider, ConvexReactClient } from "convex/react";
import { ReactNode } from "react";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}
```

**Step 8: Update root layout with Convex provider and Press Start 2P font**

Modify `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Press_Start_2P, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ConvexClientProvider } from "./ConvexClientProvider";

const pressStart = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "NeuroFold",
  description: "Level up your neuroplasticity",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${pressStart.variable} ${jetbrainsMono.variable} bg-[#0a0a0a] text-white antialiased`}>
        <ConvexClientProvider>
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );
}
```

**Step 9: Set up base global styles for pixel art theme**

Modify `app/globals.css` — add after the existing Tailwind imports:

```css
/* Add these custom styles after the Tailwind/shadcn base styles */

@layer base {
  :root {
    --color-cognition: #00FFFF;
    --color-body: #00FF00;
    --color-discipline: #FFD700;
    --color-creation: #FF6600;
  }
}

/* CRT scanline overlay */
.crt-overlay::after {
  content: "";
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 0, 0, 0.08) 2px,
    rgba(0, 0, 0, 0.08) 4px
  );
  pointer-events: none;
  z-index: 9999;
}

/* Pixel-style border utility */
.pixel-border {
  border: 2px solid rgba(255, 255, 255, 0.15);
  image-rendering: pixelated;
}

/* Pixel font utility */
.font-pixel {
  font-family: var(--font-pixel), monospace;
}

.font-mono-data {
  font-family: var(--font-mono), monospace;
}
```

**Step 10: Replace default page with placeholder**

Replace `app/page.tsx`:

```tsx
export default function Home() {
  return (
    <main className="crt-overlay min-h-screen p-4">
      <h1 className="font-pixel text-lg text-cyan-400">NEUROFOLD</h1>
      <p className="font-mono-data text-sm text-white/60 mt-2">System initializing...</p>
    </main>
  );
}
```

**Step 11: Verify the app runs**

```bash
npm run dev
```

Open `http://localhost:3000` — you should see "NEUROFOLD" in pixel font on a dark background with scanlines.

**Step 12: Create asset directory and add placeholder for pixel art**

```bash
mkdir -p public/sprites
```

Create `public/sprites/README.md` noting where to drop generated pixel art assets (avatar.png, stat icons).

**Step 13: Initialize git and commit**

```bash
git init
git add .
git commit -m "feat: scaffold NeuroFold project with Next.js, Convex, shadcn, pixel theme"
```

---

## Task 2: Convex Schema & Seed Data

**Files:**
- Create: `convex/schema.ts`
- Create: `convex/seed.ts`

**Step 1: Define the Convex schema**

Create `convex/schema.ts`:

```ts
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  actions: defineTable({
    statId: v.string(),
    name: v.string(),
    xpValue: v.number(),
    isDaily: v.boolean(),
    sortOrder: v.number(),
  }).index("by_stat", ["statId"]),

  logs: defineTable({
    actionId: v.id("actions"),
    statId: v.string(),
    xpEarned: v.number(),
    baseXp: v.number(),
    multiplier: v.number(),
    completedAt: v.number(),
    date: v.string(),
  })
    .index("by_date", ["date"])
    .index("by_action_and_date", ["actionId", "date"])
    .index("by_stat_and_date", ["statId", "date"]),

  streaks: defineTable({
    statId: v.string(),
    currentStreak: v.number(),
    longestStreak: v.number(),
    lastActiveDate: v.string(),
  }).index("by_stat", ["statId"]),

  profile: defineTable({
    totalXp: v.number(),
    level: v.number(),
    xpByStat: v.object({
      cognition: v.number(),
      body: v.number(),
      discipline: v.number(),
      creation: v.number(),
    }),
    levelByStat: v.object({
      cognition: v.number(),
      body: v.number(),
      discipline: v.number(),
      creation: v.number(),
    }),
  }),
});
```

**Step 2: Create seed mutation for initial data**

Create `convex/seed.ts`:

```ts
import { mutation } from "./_generated/server";

export const seedActions = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.db.query("actions").first();
    if (existing) return "Already seeded";

    const actions = [
      // Cognition
      { statId: "cognition", name: "90 min deep work", xpValue: 10, isDaily: true, sortOrder: 0 },
      { statId: "cognition", name: "Study advanced concept", xpValue: 8, isDaily: true, sortOrder: 1 },
      { statId: "cognition", name: "Build feature", xpValue: 15, isDaily: true, sortOrder: 2 },
      // Body
      { statId: "body", name: "Run / lift / swim", xpValue: 10, isDaily: true, sortOrder: 0 },
      { statId: "body", name: "Mobility session", xpValue: 5, isDaily: true, sortOrder: 1 },
      { statId: "body", name: "7+ hrs sleep", xpValue: 8, isDaily: true, sortOrder: 2 },
      // Discipline
      { statId: "discipline", name: "No social media during work", xpValue: 5, isDaily: true, sortOrder: 0 },
      { statId: "discipline", name: "No nicotine relapse", xpValue: 10, isDaily: true, sortOrder: 1 },
      { statId: "discipline", name: "Cold exposure", xpValue: 5, isDaily: true, sortOrder: 2 },
      // Creation
      { statId: "creation", name: "Ship feature publicly", xpValue: 20, isDaily: true, sortOrder: 0 },
      { statId: "creation", name: "Publish insight post", xpValue: 15, isDaily: true, sortOrder: 1 },
      { statId: "creation", name: "Complete prototype milestone", xpValue: 30, isDaily: true, sortOrder: 2 },
    ];

    for (const action of actions) {
      await ctx.db.insert("actions", action);
    }

    // Seed profile
    const zeroStats = { cognition: 0, body: 0, discipline: 0, creation: 0 };
    await ctx.db.insert("profile", {
      totalXp: 0,
      level: 0,
      xpByStat: { ...zeroStats },
      levelByStat: { ...zeroStats },
    });

    // Seed streaks
    for (const statId of ["cognition", "body", "discipline", "creation"]) {
      await ctx.db.insert("streaks", {
        statId,
        currentStreak: 0,
        longestStreak: 0,
        lastActiveDate: "",
      });
    }

    return "Seeded successfully";
  },
});
```

**Step 3: Push schema and run seed**

```bash
npx convex dev --once
```

Then trigger the seed from a temporary test page or Convex dashboard. We'll wire it up properly in the next task.

**Step 4: Commit**

```bash
git add convex/
git commit -m "feat: add Convex schema and seed data for stats, actions, streaks, profile"
```

---

## Task 3: Core Game Logic — Utilities

**Files:**
- Create: `lib/game.ts`
- Create: `lib/game.test.ts`
- Create: `lib/constants.ts`

**Step 1: Install vitest for testing**

```bash
npm install -D vitest
```

Add to `package.json` scripts:

```json
"test": "vitest run",
"test:watch": "vitest"
```

**Step 2: Create constants file**

Create `lib/constants.ts`:

```ts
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
```

**Step 3: Write failing tests for game logic**

Create `lib/game.test.ts`:

```ts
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
```

**Step 4: Run tests to verify they fail**

```bash
npx vitest run
```

Expected: all tests FAIL (functions don't exist yet).

**Step 5: Implement game logic**

Create `lib/game.ts`:

```ts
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
```

**Step 6: Run tests to verify they pass**

```bash
npx vitest run
```

Expected: all tests PASS.

**Step 7: Commit**

```bash
git add lib/ package.json package-lock.json
git commit -m "feat: add core game logic with tests — multipliers, levels, streaks"
```

---

## Task 4: Convex Mutations & Queries

**Files:**
- Create: `convex/queries.ts`
- Create: `convex/mutations.ts`
- Modify: `convex/seed.ts` (already created)

**Step 1: Create query functions**

Create `convex/queries.ts`:

```ts
import { query } from "./_generated/server";
import { v } from "convex/values";

export const getProfile = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("profile").first();
  },
});

export const getActions = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("actions").collect();
  },
});

export const getActionsByStat = query({
  args: { statId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("actions")
      .withIndex("by_stat", (q) => q.eq("statId", args.statId))
      .collect();
  },
});

export const getStreaks = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("streaks").collect();
  },
});

export const getTodayLogs = query({
  args: { date: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("logs")
      .withIndex("by_date", (q) => q.eq("date", args.date))
      .collect();
  },
});

export const getWeekLogs = query({
  args: { startDate: v.string(), endDate: v.string() },
  handler: async (ctx, args) => {
    const allLogs = await ctx.db.query("logs").withIndex("by_date").collect();
    return allLogs.filter(
      (log) => log.date >= args.startDate && log.date <= args.endDate
    );
  },
});
```

**Step 2: Create the main completeAction mutation**

Create `convex/mutations.ts`:

```ts
import { mutation } from "./_generated/server";
import { v } from "convex/values";

const STREAK_MULTIPLIERS = [
  { minDays: 30, multiplier: 2.0 },
  { minDays: 7, multiplier: 1.5 },
  { minDays: 3, multiplier: 1.2 },
  { minDays: 0, multiplier: 1.0 },
];

function getStreakMultiplier(streakDays: number): number {
  for (const tier of STREAK_MULTIPLIERS) {
    if (streakDays >= tier.minDays) {
      return tier.multiplier;
    }
  }
  return 1.0;
}

function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

export const completeAction = mutation({
  args: {
    actionId: v.id("actions"),
  },
  handler: async (ctx, args) => {
    const action = await ctx.db.get(args.actionId);
    if (!action) throw new Error("Action not found");

    const today = getToday();

    // Check if already logged today
    const existingLog = await ctx.db
      .query("logs")
      .withIndex("by_action_and_date", (q) =>
        q.eq("actionId", args.actionId).eq("date", today)
      )
      .first();

    if (existingLog) throw new Error("Action already completed today");

    // Get streak for this stat
    const streak = await ctx.db
      .query("streaks")
      .withIndex("by_stat", (q) => q.eq("statId", action.statId))
      .first();

    const currentStreak = streak?.currentStreak ?? 0;
    const multiplier = getStreakMultiplier(currentStreak);
    const xpEarned = Math.round(action.xpValue * multiplier);

    // Log the action
    await ctx.db.insert("logs", {
      actionId: args.actionId,
      statId: action.statId,
      xpEarned,
      baseXp: action.xpValue,
      multiplier,
      completedAt: Date.now(),
      date: today,
    });

    // Update streak
    if (streak) {
      const lastActive = streak.lastActiveDate;
      let newStreak = currentStreak;

      if (lastActive !== today) {
        // First action for this stat today
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        if (lastActive === yesterdayStr) {
          newStreak = currentStreak + 1;
        } else if (lastActive !== today) {
          newStreak = 1; // Reset streak
        }

        await ctx.db.patch(streak._id, {
          currentStreak: newStreak,
          longestStreak: Math.max(streak.longestStreak, newStreak),
          lastActiveDate: today,
        });
      }
    }

    // Update profile
    const profile = await ctx.db.query("profile").first();
    if (profile) {
      const statId = action.statId as "cognition" | "body" | "discipline" | "creation";
      const newTotalXp = profile.totalXp + xpEarned;
      const newStatXp = profile.xpByStat[statId] + xpEarned;

      await ctx.db.patch(profile._id, {
        totalXp: newTotalXp,
        level: Math.floor(newTotalXp / 100),
        xpByStat: {
          ...profile.xpByStat,
          [statId]: newStatXp,
        },
        levelByStat: {
          ...profile.levelByStat,
          [statId]: Math.floor(newStatXp / 100),
        },
      });
    }

    return { xpEarned, multiplier };
  },
});

export const uncompleteAction = mutation({
  args: {
    actionId: v.id("actions"),
  },
  handler: async (ctx, args) => {
    const today = getToday();

    // Find today's log for this action
    const log = await ctx.db
      .query("logs")
      .withIndex("by_action_and_date", (q) =>
        q.eq("actionId", args.actionId).eq("date", today)
      )
      .first();

    if (!log) throw new Error("No log found for today");

    const action = await ctx.db.get(args.actionId);
    if (!action) throw new Error("Action not found");

    // Remove the log
    await ctx.db.delete(log._id);

    // Update profile (subtract XP)
    const profile = await ctx.db.query("profile").first();
    if (profile) {
      const statId = action.statId as "cognition" | "body" | "discipline" | "creation";
      const newTotalXp = Math.max(0, profile.totalXp - log.xpEarned);
      const newStatXp = Math.max(0, profile.xpByStat[statId] - log.xpEarned);

      await ctx.db.patch(profile._id, {
        totalXp: newTotalXp,
        level: Math.floor(newTotalXp / 100),
        xpByStat: {
          ...profile.xpByStat,
          [statId]: newStatXp,
        },
        levelByStat: {
          ...profile.levelByStat,
          [statId]: Math.floor(newStatXp / 100),
        },
      });
    }

    // Check if any logs remain for this stat today
    const remainingLogs = await ctx.db
      .query("logs")
      .withIndex("by_stat_and_date", (q) =>
        q.eq("statId", action.statId).eq("date", today)
      )
      .first();

    // If no logs remain for this stat today, revert streak
    if (!remainingLogs) {
      const streak = await ctx.db
        .query("streaks")
        .withIndex("by_stat", (q) => q.eq("statId", action.statId))
        .first();

      if (streak && streak.lastActiveDate === today) {
        // Revert to yesterday state — we can't fully reconstruct, so decrement
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split("T")[0];

        await ctx.db.patch(streak._id, {
          currentStreak: Math.max(0, streak.currentStreak - 1),
          lastActiveDate: yesterdayStr,
        });
      }
    }

    return { xpRemoved: log.xpEarned };
  },
});
```

**Step 3: Run Convex dev to validate schema and functions compile**

```bash
npx convex dev --once
```

Expected: no errors, schema and functions pushed successfully.

**Step 4: Commit**

```bash
git add convex/
git commit -m "feat: add Convex queries and mutations for XP logging, streaks, profile"
```

---

## Task 5: Dashboard Layout Shell

**Files:**
- Create: `components/Dashboard.tsx`
- Create: `components/widgets/CharacterWidget.tsx`
- Create: `components/widgets/ChecklistWidget.tsx`
- Create: `components/widgets/StatOverviewWidget.tsx`
- Create: `components/widgets/WeeklyReviewWidget.tsx`
- Modify: `app/page.tsx`

> **Note:** Use `frontend-design` skill for visual polish on these components.

**Step 1: Create the Dashboard layout component**

Create `components/Dashboard.tsx`:

```tsx
"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { getToday } from "@/lib/game";
import { CharacterWidget } from "./widgets/CharacterWidget";
import { ChecklistWidget } from "./widgets/ChecklistWidget";
import { StatOverviewWidget } from "./widgets/StatOverviewWidget";
import { WeeklyReviewWidget } from "./widgets/WeeklyReviewWidget";

export function Dashboard() {
  const profile = useQuery(api.queries.getProfile);
  const actions = useQuery(api.queries.getActions);
  const streaks = useQuery(api.queries.getStreaks);
  const todayLogs = useQuery(api.queries.getTodayLogs, { date: getToday() });

  const completeAction = useMutation(api.mutations.completeAction);
  const uncompleteAction = useMutation(api.mutations.uncompleteAction);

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
    <div className="crt-overlay min-h-screen p-4 md:p-6">
      {/* Header */}
      <header className="flex items-center justify-between mb-6">
        <h1 className="font-pixel text-lg md:text-xl text-cyan-400">
          NEUROFOLD
        </h1>
        <div className="font-pixel text-xs text-white/80">
          Level {profile.level} • {profile.totalXp.toLocaleString()} XP
        </div>
      </header>

      {/* Command Center Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-4">
        {/* Top row */}
        <CharacterWidget profile={profile} streaks={streaks} />
        <ChecklistWidget
          actions={actions}
          completedActionIds={completedActionIds}
          streaks={streaks}
          onComplete={(actionId) => completeAction({ actionId })}
          onUncomplete={(actionId) => uncompleteAction({ actionId })}
        />

        {/* Stat Overview - full width */}
        <div className="lg:col-span-2">
          <StatOverviewWidget profile={profile} streaks={streaks} />
        </div>

        {/* Weekly Review - full width */}
        <div className="lg:col-span-2">
          <WeeklyReviewWidget />
        </div>
      </div>
    </div>
  );
}
```

**Step 2: Create placeholder CharacterWidget**

Create `components/widgets/CharacterWidget.tsx`:

```tsx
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
      {/* Avatar placeholder — will be replaced with pixel art */}
      <div className="w-24 h-24 bg-white/10 rounded border-2 border-cyan-400/30 flex items-center justify-center">
        <span className="font-pixel text-2xl text-cyan-400">?</span>
      </div>

      <div className="text-center">
        <p className="font-pixel text-xs text-white/60">LEVEL</p>
        <p className="font-pixel text-2xl text-white">{profile.level}</p>
      </div>

      {bestStreak && bestStreak.currentStreak > 0 && (
        <div className="text-center">
          <p className="font-pixel text-[10px] text-white/40">BEST STREAK</p>
          <p className="font-mono-data text-sm text-orange-400">
            🔥 {bestStreak.currentStreak}d
          </p>
        </div>
      )}

      {bestMultiplier > 1.0 && (
        <div className="text-center">
          <p className="font-pixel text-[10px] text-white/40">MULTIPLIER</p>
          <p className="font-mono-data text-sm text-yellow-400">
            {bestMultiplier}x
          </p>
        </div>
      )}
    </div>
  );
}
```

**Step 3: Create placeholder ChecklistWidget**

Create `components/widgets/ChecklistWidget.tsx`:

```tsx
"use client";

import { Doc, Id } from "@/convex/_generated/dataModel";
import { STATS } from "@/lib/constants";
import { getStreakMultiplier } from "@/lib/game";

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
  const streakMap = Object.fromEntries(
    streaks.map((s) => [s.statId, s])
  );

  return (
    <div className="pixel-border rounded-lg bg-white/5 p-4">
      <h2 className="font-pixel text-xs text-white/60 mb-4">DAILY CHECKLIST</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {STATS.map((stat) => {
          const statActions = actions
            .filter((a) => a.statId === stat.id && a.isDaily)
            .sort((a, b) => a.sortOrder - b.sortOrder);
          const streak = streakMap[stat.id];
          const multiplier = streak
            ? getStreakMultiplier(streak.currentStreak)
            : 1.0;

          return (
            <div key={stat.id}>
              <h3
                className="font-pixel text-[10px] mb-2"
                style={{ color: stat.color }}
              >
                {stat.name.toUpperCase()}
              </h3>
              <div className="space-y-1.5">
                {statActions.map((action) => {
                  const isCompleted = completedActionIds.has(action._id);
                  const displayXp = Math.round(action.xpValue * multiplier);

                  return (
                    <label
                      key={action._id}
                      className={`flex items-center gap-2 cursor-pointer group ${
                        isCompleted ? "opacity-50" : ""
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isCompleted}
                        onChange={() =>
                          isCompleted
                            ? onUncomplete(action._id)
                            : onComplete(action._id)
                        }
                        className="accent-current"
                        style={
                          { accentColor: stat.color } as React.CSSProperties
                        }
                      />
                      <span
                        className={`font-mono-data text-xs text-white/80 flex-1 ${
                          isCompleted ? "line-through" : ""
                        }`}
                      >
                        {action.name}
                      </span>
                      <span
                        className="font-mono-data text-[10px]"
                        style={{ color: stat.color }}
                      >
                        +{displayXp}
                      </span>
                    </label>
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
```

**Step 4: Create placeholder StatOverviewWidget**

Create `components/widgets/StatOverviewWidget.tsx`:

```tsx
"use client";

import { Doc } from "@/convex/_generated/dataModel";
import { STATS, XP_PER_LEVEL } from "@/lib/constants";
import { getStreakMultiplier, xpInCurrentLevel } from "@/lib/game";

interface StatOverviewWidgetProps {
  profile: Doc<"profile">;
  streaks: Doc<"streaks">[];
}

export function StatOverviewWidget({ profile, streaks }: StatOverviewWidgetProps) {
  const streakMap = Object.fromEntries(
    streaks.map((s) => [s.statId, s])
  );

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
          const multiplier = streak
            ? getStreakMultiplier(streak.currentStreak)
            : 1.0;

          return (
            <div key={stat.id} className="flex items-center gap-3">
              <span
                className="font-pixel text-[10px] w-24 truncate"
                style={{ color: stat.color }}
              >
                {stat.name}
              </span>
              <span className="font-mono-data text-xs text-white/60 w-12">
                Lv {level}
              </span>
              {/* Pixel-style progress bar */}
              <div className="flex-1 h-4 bg-white/5 rounded-sm overflow-hidden pixel-border">
                <div
                  className="h-full transition-all duration-500"
                  style={{
                    width: `${progressPct}%`,
                    backgroundColor: stat.color,
                    imageRendering: "pixelated",
                  }}
                />
              </div>
              <span className="font-mono-data text-xs text-white/40 w-16 text-right">
                {xp} XP
              </span>
              {streak && streak.currentStreak > 0 && (
                <span className="font-mono-data text-[10px] text-orange-400 w-20 text-right">
                  🔥 {streak.currentStreak}d ({multiplier}x)
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
```

**Step 5: Create placeholder WeeklyReviewWidget**

Create `components/widgets/WeeklyReviewWidget.tsx`:

```tsx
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

  const topStatId = Object.entries(xpByStat).sort(
    ([, a], [, b]) => b - a
  )[0]?.[0];
  const topStat = STATS.find((s) => s.id === topStatId);

  return (
    <div className="pixel-border rounded-lg bg-white/5 p-4">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between"
      >
        <h2 className="font-pixel text-xs text-white/60">WEEKLY REVIEW</h2>
        <span className="font-pixel text-xs text-white/40">
          {isExpanded ? "▴" : "▾"}
        </span>
      </button>

      {/* Summary row — always visible */}
      <div className="flex gap-6 mt-3 font-mono-data text-xs">
        <span className="text-white/80">
          +{totalXp} XP this week
        </span>
        {topStat && (
          <span style={{ color: topStat.color }}>
            Top: {topStat.name}
          </span>
        )}
        <span className="text-white/40">
          Avg: {avgPerDay}/day
        </span>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="mt-4 space-y-3">
          <div className="space-y-2">
            {STATS.map((stat) => {
              const statXp = xpByStat[stat.id] || 0;
              const pct = totalXp > 0 ? Math.round((statXp / totalXp) * 100) : 0;

              return (
                <div key={stat.id} className="flex items-center gap-3">
                  <span
                    className="font-pixel text-[10px] w-24"
                    style={{ color: stat.color }}
                  >
                    {stat.name}
                  </span>
                  <div className="flex-1 h-3 bg-white/5 rounded-sm overflow-hidden">
                    <div
                      className="h-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: stat.color,
                      }}
                    />
                  </div>
                  <span className="font-mono-data text-[10px] text-white/40 w-16 text-right">
                    {statXp} XP ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
```

**Step 6: Wire everything into the main page**

Replace `app/page.tsx`:

```tsx
"use client";

import { Dashboard } from "@/components/Dashboard";

export default function Home() {
  return <Dashboard />;
}
```

**Step 7: Run dev server and verify the dashboard renders**

```bash
npm run dev
```

Open `http://localhost:3000`. You should see the full command-center layout with all 4 widgets. The checklist should show all 12 actions grouped by stat. Checking a box should log XP in real-time.

**Step 8: Commit**

```bash
git add components/ app/page.tsx
git commit -m "feat: add command-center dashboard with all 4 widgets wired to Convex"
```

---

## Task 6: XP Float Animation

**Files:**
- Create: `components/XpToast.tsx`
- Modify: `components/widgets/ChecklistWidget.tsx`

**Step 1: Create XP float animation component**

Create `components/XpToast.tsx`:

```tsx
"use client";

import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";

interface XpToastProps {
  xp: number;
  color: string;
  id: string;
}

export function XpToastContainer({
  toasts,
}: {
  toasts: XpToastProps[];
}) {
  return (
    <AnimatePresence>
      {toasts.map((toast) => (
        <motion.div
          key={toast.id}
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: -30 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute -top-2 right-0 pointer-events-none"
        >
          <span
            className="font-pixel text-xs"
            style={{ color: toast.color }}
          >
            +{toast.xp} XP
          </span>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
```

**Step 2: Integrate XP toasts into ChecklistWidget**

Modify `components/widgets/ChecklistWidget.tsx` to add a local state for toasts. When an action is completed, push a toast with a unique ID. Auto-remove toasts after 1 second.

Add to each action's `onChange` handler:

```tsx
// Inside the onChange handler, after calling onComplete:
const toastId = `${action._id}-${Date.now()}`;
setToasts((prev) => [...prev, { id: toastId, xp: displayXp, color: stat.color }]);
setTimeout(() => {
  setToasts((prev) => prev.filter((t) => t.id !== toastId));
}, 1000);
```

Wrap each action row in `position: relative` so the toast floats above it.

**Step 3: Verify animation works**

Run dev server, check a box — you should see "+N XP" float up and fade out.

**Step 4: Commit**

```bash
git add components/
git commit -m "feat: add XP float animation on action completion"
```

---

## Task 7: Pixel Art Integration

**Files:**
- Modify: `components/widgets/CharacterWidget.tsx`
- Add: pixel art files to `public/sprites/`

**Step 1: Drop generated pixel art assets into `public/sprites/`**

Expected files:
- `public/sprites/avatar.png` (128x128 pixel character)
- `public/sprites/icon-cognition.png` (32x32)
- `public/sprites/icon-body.png` (32x32)
- `public/sprites/icon-discipline.png` (32x32)
- `public/sprites/icon-creation.png` (32x32)

If assets are not ready yet, this task can be deferred — the placeholder `?` character works fine.

**Step 2: Update CharacterWidget to use pixel avatar**

Replace the placeholder `?` div with:

```tsx
<img
  src="/sprites/avatar.png"
  alt="Character"
  className="w-24 h-24 pixelated"
  style={{ imageRendering: "pixelated" }}
/>
```

**Step 3: Add stat icons to checklist headers (optional)**

In `ChecklistWidget.tsx`, add icon images next to stat names if the icon files exist.

**Step 4: Commit**

```bash
git add public/sprites/ components/
git commit -m "feat: integrate pixel art avatar and stat icons"
```

---

## Task 8: Seed Data Trigger & Final Polish

**Files:**
- Create: `app/seed/page.tsx` (temporary seed page)
- Review: all components for visual polish

**Step 1: Create a simple seed trigger page**

Create `app/seed/page.tsx`:

```tsx
"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function SeedPage() {
  const seed = useMutation(api.seed.seedActions);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
      <button
        onClick={async () => {
          const result = await seed();
          alert(result);
        }}
        className="font-pixel text-sm text-cyan-400 border border-cyan-400 px-4 py-2 hover:bg-cyan-400/10"
      >
        SEED DATABASE
      </button>
    </div>
  );
}
```

Visit `/seed` once to populate the database, then the main dashboard will work.

**Step 2: Test the full flow**

1. Visit `/seed` → click "SEED DATABASE"
2. Visit `/` → verify all 4 widgets render
3. Check an action → verify XP logs, float animation, stat bar updates
4. Uncheck an action → verify XP reverses
5. Check all actions in one stat → verify streak updates next day
6. Expand weekly review → verify stats show

**Step 3: Commit**

```bash
git add app/seed/
git commit -m "feat: add seed page for initial database population"
```

---

## Task 9: Weekly Review Chart

**Files:**
- Modify: `components/widgets/WeeklyReviewWidget.tsx`

**Step 1: Add Recharts stacked bar chart to expanded weekly review**

In the expanded section of `WeeklyReviewWidget.tsx`, add a `BarChart` showing daily XP broken down by stat. Use stat colors for each segment of the stacked bar.

Data preparation: group `weekLogs` by date, then by statId. Build an array like:

```ts
[
  { date: "Mon", cognition: 25, body: 10, discipline: 15, creation: 0 },
  { date: "Tue", cognition: 10, body: 18, discipline: 5, creation: 20 },
  // ...
]
```

Use `ResponsiveContainer`, `BarChart`, `Bar` (one per stat, stacked), `XAxis`, `YAxis`, `Tooltip`. Style the chart background transparent, axis text white/40, use stat colors.

**Step 2: Verify chart renders in expanded state**

Open dashboard, expand weekly review, verify stacked bar chart shows.

**Step 3: Commit**

```bash
git add components/widgets/WeeklyReviewWidget.tsx
git commit -m "feat: add stacked bar chart to weekly review"
```

---

## Task 10: Responsive Design & Final Verification

**Files:**
- Modify: `components/Dashboard.tsx` (responsive grid tweaks)
- Modify: various widget files for mobile sizing

**Step 1: Test at mobile breakpoints**

Open Chrome DevTools, test at 375px and 768px widths. The grid should stack to single column on mobile.

**Step 2: Adjust font sizes and spacing for mobile**

- Reduce pixel font sizes on small screens
- Stack the checklist 2x2 grid to single column on mobile
- Ensure stat overview rows wrap gracefully

**Step 3: Run full verification**

```bash
npm run build
```

Verify no build errors.

```bash
npx vitest run
```

Verify all tests pass.

**Step 4: Final commit**

```bash
git add .
git commit -m "feat: responsive design and final polish for v1"
```

---

## Summary

| Task | Description | Key Files |
|------|-------------|-----------|
| 1 | Project scaffolding | Next.js + Convex + shadcn + theme |
| 2 | Convex schema & seed | `convex/schema.ts`, `convex/seed.ts` |
| 3 | Core game logic + tests | `lib/game.ts`, `lib/game.test.ts` |
| 4 | Convex mutations & queries | `convex/mutations.ts`, `convex/queries.ts` |
| 5 | Dashboard layout + all widgets | `components/Dashboard.tsx`, 4 widget files |
| 6 | XP float animation | `components/XpToast.tsx` |
| 7 | Pixel art integration | `public/sprites/`, widget updates |
| 8 | Seed trigger & flow test | `app/seed/page.tsx` |
| 9 | Weekly review chart | Recharts integration |
| 10 | Responsive design & verification | Mobile layout, build check |
