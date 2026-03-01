# NeuroFold Design Document

## Overview

NeuroFold is a gamification web app for neuroplasticity. You level up a pixel-art character by completing daily habits across 4 core stats. Streaks compound XP, mirroring how real neural pathways strengthen with repetition.

## Tech Stack

- **Framework:** Next.js (App Router)
- **Backend:** Convex (real-time reactive database)
- **Auth:** None (single user, v1)
- **Styling:** Tailwind CSS + custom pixel-art theme
- **Components:** shadcn/ui (base) with heavy custom styling
- **Animations:** Framer Motion
- **Charts:** Recharts (styled to pixel aesthetic)
- **Font:** Press Start 2P (Google Fonts) for headings, monospace for data
- **Art:** Pre-generated pixel art assets via image generation models

## Core Mechanics

### 4 Stats

| Stat | Color | Actions |
|------|-------|---------|
| Cognition | Cyan (#00FFFF) | Deep work, study, build features |
| Body | Green (#00FF00) | Training, mobility, sleep |
| Discipline | Gold (#FFD700) | Impulse control, discomfort training |
| Creation | Orange (#FF6600) | Shipping output publicly |

### XP System

Each action has a base XP value. XP is multiplied by the current streak multiplier for that stat.

Example actions:
- 90 min deep work = +10 XP (Cognition)
- Run/lift/swim = +10 XP (Body)
- No nicotine relapse = +10 XP (Discipline)
- Ship feature publicly = +20 XP (Creation)

### Level System

- Level = Total XP / 100 (floor)
- Per-stat levels also tracked: Stat Level = Stat XP / 100
- Overall level is the aggregate across all stats

### Streak Multiplier

| Consecutive Days | Multiplier |
|-----------------|------------|
| 0-2 days | 1.0x |
| 3-6 days | 1.2x |
| 7-29 days | 1.5x |
| 30+ days | 2.0x |

- Streaks are per-stat (not global)
- A stat's streak increments when at least 1 action is completed in that stat for the day
- Day resets at midnight local time
- Zero completions for a day resets that stat's streak to 0

## Data Model (Convex)

### `stats` (static config)
```
{
  id: string,          // "cognition" | "body" | "discipline" | "creation"
  name: string,        // "Cognition"
  color: string,       // "#00FFFF"
  icon: string,        // "brain"
}
```

### `actions` (configurable XP templates)
```
{
  statId: string,      // references stat id
  name: string,        // "90 min deep work"
  xpValue: number,     // 10
  isDaily: boolean,    // appears in daily checklist
}
```

### `logs` (completed XP entries)
```
{
  actionId: Id<"actions">,
  statId: string,
  xpEarned: number,    // after multiplier
  baseXp: number,      // before multiplier
  multiplier: number,  // 1.0, 1.2, 1.5, or 2.0
  completedAt: number, // timestamp
  date: string,        // "2026-03-02" for daily grouping
}
```

### `streaks` (per-stat tracking)
```
{
  statId: string,
  currentStreak: number,
  longestStreak: number,
  lastActiveDate: string,
}
```

### `profile` (single user aggregate)
```
{
  totalXp: number,
  level: number,
  xpByStat: { cognition, body, discipline, creation },
  levelByStat: { cognition, body, discipline, creation },
}
```

## UI Design

### Architecture: Command-Center Grid

Single-page dashboard with 4 widgets in a CSS Grid layout.

### Layout

```
+------------------+--------------------------------------+
|                  |                                      |
|    CHARACTER     |          DAILY CHECKLIST             |
|    WIDGET        |   (2x2 grid of stat buckets)        |
|                  |                                      |
|  - Pixel avatar  |  COGNITION        BODY              |
|  - Overall level |  [ ] Action +XP   [ ] Action +XP    |
|  - Best streak   |  [ ] Action +XP   [ ] Action +XP    |
|  - Multiplier    |                                      |
|                  |  DISCIPLINE       CREATION           |
|                  |  [ ] Action +XP   [ ] Action +XP    |
|                  |  [ ] Action +XP   [ ] Action +XP    |
+------------------+--------------------------------------+
|                                                         |
|                   STAT OVERVIEW                         |
|  Cognition  Lv 4  [========  ]  340 XP  16d (1.5x)    |
|  Body       Lv 3  [======    ]  280 XP   8d (1.5x)    |
|  Discipline Lv 3  [=====     ]  310 XP  14d (1.5x)    |
|  Creation   Lv 3  [======    ]  317 XP   2d (1.0x)    |
|                                                         |
+---------------------------------------------------------+
|              WEEKLY REVIEW [Expand]                      |
|  This week: +347 XP | Top: Cognition | Avg: 49/day     |
+---------------------------------------------------------+
```

### Widget Details

**Character Widget (top-left)**
- Static pixel avatar with level badge
- Overall level number prominently displayed
- Best active streak with fire icon
- Current highest multiplier

**Daily Checklist Widget (top-right, 2x2 stat grid)**
- 4 quadrants, one per stat, color-coded headers
- Each action shows name + XP value (with multiplier pre-applied)
- Checking a box: instantly logs XP, animates stat bar fill, floats "+N XP" toast
- Checked items get strikethrough + reduced opacity
- Unchecking reverses the XP log

**Stat Overview Widget (full width)**
- One row per stat: name, level, pixel-style progress bar, total XP, streak days, multiplier badge
- Progress bar shows XP toward next level (0-100 within current level)
- Streak count with fire icon, multiplier in parentheses

**Weekly Review Widget (full width, collapsible)**
- Collapsed: one-line summary (total XP, top stat, daily average)
- Expanded: stacked bar chart (daily XP colored by stat) + stat breakdown percentages

### Visual Style

- Dark background (#0a0a0a or deep navy)
- Pixel-style font: Press Start 2P for headings, monospace for data
- Stat colors: Cognition=cyan, Body=green, Discipline=gold, Creation=orange
- Chunky pixel-style progress bars
- Subtle CRT scanline overlay (CSS-only)
- 2px solid pixel-style widget borders
- Dark widget backgrounds with slight elevation

### Interactions

- **Check action:** Instant Convex mutation, XP float animation, bar fill animation
- **Uncheck action:** Reverses log, bar deflates
- **Expand weekly review:** Smooth expand animation, chart renders
- **Daily reset:** Checklist clears at midnight local time, new day starts fresh

## Art Assets (Pre-generated)

Generate before development:
- 1 pixel avatar sprite (static, ~64x64 or 128x128)
- 4 stat icons (brain, dumbbell, shield, hammer) in pixel style
- Optional: background scene for character widget

## Out of Scope (v1)

- Authentication / multi-user
- Achievements / badges
- Character evolution stages
- Sound effects
- Mobile native app
- Data export
- Custom action editor (actions seeded via Convex dashboard for v1)
