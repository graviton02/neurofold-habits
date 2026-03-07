"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useTheme } from "@/lib/theme";

export function FooterCtaSection() {
  const { theme } = useTheme();

  return (
    <div className="relative min-h-[50vh] flex flex-col">
      {/* CTA area */}
      <div className="relative flex-1 flex flex-col items-center justify-center py-24 px-6 overflow-hidden">

        {/* Content */}
        <div className="relative z-10 text-center flex flex-col items-center gap-6">
          {/* Headline */}
          <motion.h2
            className="font-pixel text-2xl md:text-4xl text-text-primary"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            YOUR NEURAL OS AWAITS
          </motion.h2>

          {/* Subtext */}
          <motion.p
            className="font-mono-data text-sm text-text-secondary"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Every day you delay, a synapse weakens.
          </motion.p>

          {/* CTA button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <Link
              href="/app"
              className="font-pixel text-sm px-8 py-4 bg-nf-accent text-page-bg"
              style={{
                boxShadow:
                  theme === "dark"
                    ? "0 0 20px rgba(0,255,255,0.4), 0 0 40px rgba(0,255,255,0.2)"
                    : "none",
              }}
            >
              INITIALIZE
            </Link>
          </motion.div>

          {/* Fine print */}
          <p className="font-mono-data text-xs text-text-muted">
            Free. No account required.
          </p>
        </div>
      </div>

      {/* Footer bar */}
      <div className="relative z-10 border-t border-pixel-border px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <span className="font-pixel text-[8px] text-text-muted">
            NEUROFOLD 2026
          </span>
          <span className="font-mono-data text-xs text-text-muted">
            Built for neuroplasticity.
          </span>
        </div>
      </div>
    </div>
  );
}
