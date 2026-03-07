"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDark = theme === "dark";

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        width: "48px",
        height: "24px",
        padding: "2px",
        cursor: "pointer",
        background: "none",
        border: "2px solid var(--color-pixel-border)",
        backgroundColor: isDark ? "#1a1a2e" : "#e8e0d0",
        transition: "background-color 0.2s steps(4)",
        imageRendering: "pixelated",
        outline: "none",
      }}
      className="focus-visible:ring-2 focus-visible:ring-[var(--color-nf-accent)]"
    >
      {/* Track pixel grid texture */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: isDark
            ? "radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px)"
            : "radial-gradient(circle, rgba(0,0,0,0.05) 1px, transparent 1px)",
          backgroundSize: "4px 4px",
          pointerEvents: "none",
        }}
      />

      {/* Decorative dots: stars in dark, sparkles in light */}
      {isDark && (
        <>
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "5px",
              top: "4px",
              width: "2px",
              height: "2px",
              backgroundColor: "rgba(255,255,255,0.7)",
            }}
          />
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "9px",
              top: "9px",
              width: "2px",
              height: "2px",
              backgroundColor: "rgba(255,255,255,0.5)",
            }}
          />
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "5px",
              top: "14px",
              width: "2px",
              height: "2px",
              backgroundColor: "rgba(255,255,255,0.4)",
            }}
          />
        </>
      )}

      {/* Thumb */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "2px",
          left: isDark ? "calc(100% - 22px)" : "2px",
          width: "20px",
          height: "20px",
          backgroundColor: "var(--color-nf-accent)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "left 0.2s steps(4)",
          boxShadow: isDark
            ? "inset -2px -2px 0 rgba(0,0,0,0.35), inset 2px 2px 0 rgba(255,255,255,0.15)"
            : "inset -2px -2px 0 rgba(0,0,0,0.2), inset 2px 2px 0 rgba(255,255,255,0.35)",
        }}
      >
        <span
          className="font-pixel"
          style={{
            fontSize: "10px",
            lineHeight: 1,
            color: isDark ? "#0d0d1a" : "#1a3340",
            userSelect: "none",
            display: "block",
          }}
        >
          {isDark ? "☾" : "☀"}
        </span>
      </span>
    </button>
  );
}
