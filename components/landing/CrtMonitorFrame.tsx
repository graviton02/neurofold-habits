"use client";

import React from "react";

interface CrtMonitorFrameProps {
  children: React.ReactNode;
  label?: string;
  ledColors?: string[];
  className?: string;
}

const DEFAULT_LED_COLORS = ["#00FFFF", "#00FF00", "#FFD700", "#FF6600"];

export function CrtMonitorFrame({
  children,
  label,
  ledColors = DEFAULT_LED_COLORS,
  className,
}: CrtMonitorFrameProps) {
  return (
    <>
      <style>{`
        .dark .crt-screen::after {
          content: "";
          position: absolute;
          inset: 0;
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.05) 2px,
            rgba(0, 0, 0, 0.05) 4px
          );
          pointer-events: none;
          border-radius: inherit;
        }
      `}</style>

      <div
        className={`pixel-border rounded-xl bg-[var(--color-surface)] p-3${className ? ` ${className}` : ""}`}
        style={{ padding: "12px" }}
      >
        <div
          className="crt-screen rounded-lg overflow-hidden relative"
          style={{
            boxShadow: "inset 0 2px 8px rgba(0, 0, 0, 0.4)",
          }}
        >
          {children}
        </div>

        <div className="flex items-center justify-between mt-2 px-1">
          <div className="flex items-center gap-2">
            {ledColors.map((color, index) => (
              <div
                key={index}
                style={{
                  width: "8px",
                  height: "8px",
                  backgroundColor: color,
                  flexShrink: 0,
                }}
              />
            ))}
          </div>

          {label && (
            <span
              className="font-pixel text-[8px]"
              style={{ color: "var(--color-text-muted)" }}
            >
              {label}
            </span>
          )}
        </div>
      </div>
    </>
  );
}
