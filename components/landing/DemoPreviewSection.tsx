"use client";

import { useState } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import { useTheme } from "@/lib/theme";
import { CrtMonitorFrame } from "./CrtMonitorFrame";

export function DemoPreviewSection() {
  const { theme } = useTheme();
  const [imgError, setImgError] = useState(false);

  const screenshotSrc =
    theme === "dark"
      ? "/landing/dashboard-screenshot-dark.png"
      : "/landing/dashboard-screenshot-light.png";

  return (
    <section className="relative min-h-[90vh] py-24 px-6 flex flex-col items-center justify-center">

      <div className="relative z-10 max-w-5xl mx-auto mb-16 w-full">
        <p className="font-pixel text-lg text-nf-accent">&gt; COMMAND.CENTER</p>
        <hr className="border-nf-accent/30 mt-4" />
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="relative z-10 w-full max-w-4xl mx-auto"
      >
        <CrtMonitorFrame label="NEUROFOLD COMMAND CENTER v1.0">
          {imgError ? (
            <div className="bg-[var(--color-surface)] aspect-video flex items-center justify-center">
              <span className="font-pixel text-xs text-text-muted">
                SCREENSHOT PENDING...
              </span>
            </div>
          ) : (
            <Image
              src={screenshotSrc}
              alt="NeuroFold Dashboard"
              width={1920}
              height={1080}
              unoptimized
              onError={() => setImgError(true)}
              className="w-full h-auto block"
            />
          )}
        </CrtMonitorFrame>
      </motion.div>
    </section>
  );
}
