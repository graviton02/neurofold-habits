"use client";

import { motion, AnimatePresence } from "motion/react";

interface XpToastItem {
  id: string;
  xp: number;
  color: string;
}

export function XpToastContainer({ toasts }: { toasts: XpToastItem[] }) {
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
          <span className="font-pixel text-xs" style={{ color: toast.color }}>
            +{toast.xp} XP
          </span>
        </motion.div>
      ))}
    </AnimatePresence>
  );
}
