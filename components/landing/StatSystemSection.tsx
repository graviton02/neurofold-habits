"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import { useTheme } from "@/lib/theme";
import { STATS } from "@/lib/constants";
import { PixelProgressBar } from "./PixelProgressBar";

const DESCRIPTIONS: Record<string, string> = {
  cognition: "Deep work. Study. Problem solving. Build the neural architecture of expertise.",
  body: "Movement. Recovery. Sleep. The hardware that runs your mind.",
  discipline: "Impulse control. Delayed gratification. The override protocol.",
  creation: "Ship publicly. Make things. Convert knowledge into output.",
};

const LIGHT_COLORS: Record<string, string> = {
  cognition: "#0088aa",
  body: "#2d8a2d",
  discipline: "#b8960f",
  creation: "#cc5500",
};

export function StatSystemSection() {
  const { theme } = useTheme();
  const [inView, setInView] = useState(false);

  const isDark = theme === "dark";

  return (
    <section className="relative min-h-screen py-24 px-6">

      <div className="relative z-10 max-w-5xl mx-auto mb-16">
        <p className="font-pixel text-lg text-nf-accent">&gt; STAT.SYSTEM</p>
        <hr className="border-nf-accent/30 mt-4" />
      </div>

      <motion.div
        className="relative z-10 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6"
        onViewportEnter={() => setInView(true)}
        viewport={{ once: true, margin: "-100px" }}
      >
        {STATS.map((stat, index) => {
          const color = isDark ? stat.color : LIGHT_COLORS[stat.id];

          return (
            <motion.div
              key={stat.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
              viewport={{ once: true, margin: "-100px" }}
              className="pixel-border rounded-lg p-6 bg-[var(--color-surface)] backdrop-blur-sm"
            >
              <div className="flex items-center gap-4">
                <Image
                  src={`/sprites/icon-${stat.id}.png`}
                  width={80}
                  height={80}
                  unoptimized
                  style={{ imageRendering: "pixelated" }}
                  alt={stat.name}
                  className="w-20 h-20"
                />
                <span
                  className="font-pixel text-sm"
                  style={{ color }}
                >
                  {stat.name}
                </span>
              </div>

              <p className="font-mono-data text-xs text-text-muted mt-4">
                {DESCRIPTIONS[stat.id]}
              </p>

              <div className="mt-4">
                <PixelProgressBar
                  color={color}
                  targetPercent={70}
                  animate={inView}
                />
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
