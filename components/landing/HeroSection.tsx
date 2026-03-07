"use client";

import { motion } from "motion/react";
import Link from "next/link";
import Image from "next/image";
import { useTheme } from "@/lib/theme";
import { BootSequence } from "./BootSequence";

export function HeroSection() {
  const { theme } = useTheme();

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center gap-8 pt-20">
        {/* Boot Sequence */}
        <div className="mb-8 self-start max-w-md mx-auto text-left">
          <BootSequence startDelay={0.2} />
        </div>

        {/* Avatar */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.6, ease: "easeOut" }}
        >
          <div className="relative w-[280px] h-[280px] border-2 border-cyan-400">
            <Image
              src="/sprites/avatar.png"
              alt="Neural avatar"
              width={280}
              height={280}
              unoptimized
              style={{ imageRendering: "pixelated" }}
              className="w-full h-full"
            />
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="font-pixel text-4xl md:text-6xl text-text-primary"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.6, duration: 0.6 }}
          style={{
            textShadow:
              theme === "dark"
                ? "0 0 30px rgba(0,255,255,0.5), 0 0 60px rgba(0,255,255,0.2)"
                : "none",
          }}
        >
          NEUROFOLD
        </motion.h1>

        {/* Subheadline */}
        <motion.p
          className="font-mono-data text-base md:text-lg text-text-secondary max-w-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.0, duration: 0.6 }}
        >
          Rewire your brain through gamified daily habits. Level up 4 neural
          stats. Build unbreakable streaks.
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.4, duration: 0.6 }}
        >
          <Link
            href="/app"
            className="font-pixel text-sm px-8 py-4 bg-nf-accent text-page-bg"
            style={{
              boxShadow:
                theme === "dark"
                  ? "0 0 20px var(--color-nf-accent), 0 0 40px var(--color-nf-accent)"
                  : "none",
            }}
          >
            BEGIN SEQUENCE
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
