"use client";

import { motion } from "motion/react";
import { useTheme } from "@/lib/theme";

const LIGHT_STAT_COLORS: Record<string, string> = {
  cognition: "#0088aa",
  body: "#2d8a2d",
  discipline: "#b8960f",
  creation: "#cc5500",
};

const DARK_STAT_COLORS: Record<string, string> = {
  cognition: "#00FFFF",
  body: "#00FF00",
  discipline: "#FFD700",
  creation: "#FF6600",
};

const CHECKLIST_ITEMS = [
  { label: "Deep work session (2h)", checked: true },
  { label: "Morning run", checked: true },
  { label: "Read 30 pages", checked: false },
  { label: "Ship a commit", checked: false },
];

const MULTIPLIERS = [
  { days: "3d", value: "1.2x", highlight: false },
  { days: "7d", value: "1.5x", highlight: true },
  { days: "30d", value: "2.0x", highlight: false, accent: true },
];

const STAT_BARS = [
  { id: "cognition", label: "COGNITION", percent: 85 },
  { id: "body", label: "BODY", percent: 60 },
  { id: "discipline", label: "DISCIPLINE", percent: 75 },
  { id: "creation", label: "CREATION", percent: 45 },
];

const DOT_TOPS = ["top-0", "top-[calc(33.333%)]", "top-[calc(66.666%)]"];

export function HowItWorksSection() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const statColors = isDark ? DARK_STAT_COLORS : LIGHT_STAT_COLORS;

  const steps = [
    {
      number: "01",
      title: "LOG DAILY ACTIONS",
      description:
        "Check off habits each day. Each stat has its own actions worth XP.",
      visual: (
        <div className="pixel-border rounded p-4 bg-[var(--color-surface)] max-w-xs">
          <div className="flex flex-col gap-2">
            {CHECKLIST_ITEMS.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className={`w-3 h-3 border border-nf-accent/50 flex-shrink-0 ${
                    item.checked ? "bg-nf-accent/30" : ""
                  }`}
                />
                <span
                  className={`font-mono-data text-xs ${
                    item.checked
                      ? "text-text-muted line-through"
                      : "text-text-muted"
                  }`}
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      number: "02",
      title: "STACK MULTIPLIERS",
      description:
        "Consecutive days compound XP. 3d → 1.2x, 7d → 1.5x, 30d → 2.0x.",
      visual: (
        <div className="flex items-center gap-3">
          {MULTIPLIERS.map((m, i) => (
            <div
              key={i}
              className={`pixel-border rounded p-2 bg-[var(--color-surface)] flex flex-col items-center min-w-[52px] ${
                m.accent ? "border-nf-accent" : m.highlight ? "opacity-90" : "opacity-70"
              }`}
            >
              <span
                className={`font-pixel text-[10px] ${
                  m.accent
                    ? "text-nf-accent"
                    : "text-text-muted"
                }`}
              >
                {m.days}
              </span>
              <span className="font-pixel text-xs text-nf-accent mt-1">
                {m.value}
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      number: "03",
      title: "WATCH YOURSELF LEVEL UP",
      description: "Track growth across all 4 neural stats.",
      visual: (
        <div className="pixel-border rounded p-4 bg-[var(--color-surface)] max-w-xs w-full">
          <div className="flex flex-col gap-3">
            {STAT_BARS.map((stat) => (
              <div key={stat.id}>
                <span
                  className="font-pixel text-[8px] text-text-muted block mb-1"
                  style={{ color: statColors[stat.id] }}
                >
                  {stat.label}
                </span>
                <div className="w-full h-2 bg-[var(--color-surface)] border border-nf-accent/20 rounded-sm overflow-hidden">
                  <div
                    className="h-full rounded-sm"
                    style={{
                      width: `${stat.percent}%`,
                      backgroundColor: statColors[stat.id],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },
  ];

  return (
    <section className="relative min-h-[80vh] py-24 px-6">
      <div className="max-w-5xl mx-auto mb-16">
        <p className="font-pixel text-lg text-nf-accent">&gt; PROTOCOL</p>
        <hr className="border-nf-accent/30 mt-4" />
      </div>

      <div className="max-w-5xl mx-auto relative">
        {/* Vertical timeline line */}
        <div className="absolute left-6 md:left-8 top-0 bottom-0 w-px bg-nf-accent/30" />

        {/* Dots at each step position */}
        {DOT_TOPS.map((topClass, i) => (
          <div
            key={i}
            className={`absolute left-6 md:left-8 w-3 h-3 rounded-full bg-nf-accent -translate-x-1/2 ${topClass}`}
          />
        ))}

        {steps.map((step, index) => (
          <motion.div
            key={step.number}
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.2 }}
            viewport={{ once: true }}
            className="pl-16 md:pl-20 relative mb-16"
          >
            {/* Large watermark number */}
            <span className="absolute left-16 md:left-20 top-0 font-pixel text-6xl md:text-8xl text-text-muted/10 select-none leading-none pointer-events-none">
              {step.number}
            </span>

            {/* Step content */}
            <div className="relative z-10 pt-2">
              <h3 className="font-pixel text-sm text-text-primary mb-3">
                {step.title}
              </h3>
              <p className="font-mono-data text-sm text-text-secondary mb-6">
                {step.description}
              </p>
              {step.visual}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
