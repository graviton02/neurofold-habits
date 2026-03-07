"use client";

interface PixelProgressBarProps {
  color: string;
  targetPercent: number;
  animate: boolean;
  className?: string;
}

export function PixelProgressBar({
  color,
  targetPercent,
  animate,
  className,
}: PixelProgressBarProps) {
  return (
    <div
      className={`w-full${className ? ` ${className}` : ""}`}
      style={{
        height: "12px",
        backgroundColor: "var(--color-surface)",
        border: "1px solid var(--color-pixel-border)",
        imageRendering: "pixelated",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          height: "100%",
          width: animate ? `${targetPercent}%` : "0%",
          backgroundColor: color,
          transition: animate ? "width 1s ease-out" : "none",
          imageRendering: "pixelated",
        }}
      />
    </div>
  );
}
