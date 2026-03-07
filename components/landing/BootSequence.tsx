"use client";

import { motion } from "motion/react";
import { useEffect } from "react";

const LINES = [
  "> NEURAL OS v1.0",
  "> LOADING COGNITIVE MATRIX...",
  "> SYNAPTIC PATHWAYS: ONLINE",
  "> NEUROPLASTICITY ENGINE: ACTIVE",
];

interface BootSequenceProps {
  startDelay?: number;
  onComplete?: () => void;
}

export function BootSequence({ startDelay = 0.2, onComplete }: BootSequenceProps) {
  const lastIndex = LINES.length - 1;

  useEffect(() => {
    if (!onComplete) return;
    const totalDelay = (lastIndex * 0.4 + startDelay) * 1000 + 300;
    const timer = setTimeout(onComplete, totalDelay);
    return () => clearTimeout(timer);
  }, [startDelay, onComplete, lastIndex]);

  return (
    <div className="flex flex-col gap-1">
      {LINES.map((line, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: index * 0.4 + startDelay }}
          className="font-mono-data text-sm text-nf-accent/70"
        >
          {line}
          {index === lastIndex && (
            <span className="ml-0.5 animate-[blink_1s_step-end_infinite]">█</span>
          )}
        </motion.div>
      ))}
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}
