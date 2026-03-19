# NeuroFold

A gamified habit tracker built on neuroplasticity principles. Level up a pixel-art character by completing daily habits across four core stats. Streaks compound XP, mirroring how real neural pathways strengthen with repetition.

![Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![Convex](https://img.shields.io/badge/Convex-realtime-orange)
![License](https://img.shields.io/badge/License-MIT-blue)

## How It Works

You track daily actions across four stats:

| Stat | Focus |
|------|-------|
| **Cognition** | Deep work, study, building features |
| **Body** | Training, mobility, sleep |
| **Discipline** | Impulse control, discomfort training |
| **Creation** | Shipping output publicly |

Each action earns base XP. Consecutive days build streaks that multiply your XP:

| Streak | Multiplier |
|--------|------------|
| 0-2 days | 1.0x |
| 3-6 days | 1.2x |
| 7-29 days | 1.5x |
| 30+ days | 2.0x |

Levels are earned every 100 XP, tracked per-stat and overall.

## Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
- **Backend:** [Convex](https://www.convex.dev/) (real-time reactive database)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Components:** [shadcn/ui](https://ui.shadcn.com/)
- **Animations:** [Motion](https://motion.dev/) (formerly Framer Motion)
- **Charts:** [Recharts](https://recharts.org/)
- **Testing:** [Vitest](https://vitest.dev/)

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun
- A [Convex](https://www.convex.dev/) account (free tier works)

### Installation

1. Clone the repo:

```bash
git clone https://github.com/graviton02/neurofold-habits.git
cd neurofold-habits
```

2. Install dependencies:

```bash
npm install
```

3. Set up Convex:

```bash
npx convex dev --once
```

Follow the prompts to create or link a Convex project. This generates `.env.local` with your `NEXT_PUBLIC_CONVEX_URL`.

4. Start the dev server:

```bash
npm run dev
```

5. Seed the database by visiting `http://localhost:3000/seed` and clicking **SEED DATABASE**.

6. Open `http://localhost:3000` to use the app.

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
neurofold-habits/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Main dashboard
│   ├── seed/               # Database seed page
│   └── layout.tsx          # Root layout with fonts & providers
├── components/
│   ├── Dashboard.tsx        # Main dashboard container
│   ├── XpToast.tsx          # XP float animation
│   ├── ui/                  # shadcn/ui components
│   └── widgets/             # Dashboard widget components
│       ├── CharacterWidget.tsx
│       ├── ChecklistWidget.tsx
│       ├── StatOverviewWidget.tsx
│       └── WeeklyReviewWidget.tsx
├── convex/                  # Convex backend
│   ├── schema.ts            # Database schema
│   ├── queries.ts           # Read operations
│   ├── mutations.ts         # Write operations
│   └── seed.ts              # Seed data
├── lib/
│   ├── constants.ts         # Stat definitions, XP thresholds
│   ├── game.ts              # Core game logic
│   └── game.test.ts         # Game logic tests
├── assets/                  # Pixel art assets
└── docs/plans/              # Design & implementation docs
```

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
