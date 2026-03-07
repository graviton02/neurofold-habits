"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={[
        "fixed top-0 left-0 right-0 z-50 h-16 transition-colors duration-300",
        scrolled
          ? "bg-page-bg/80 backdrop-blur-md border-b border-pixel-border"
          : "bg-transparent",
      ].join(" ")}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-full">
        <span className="font-pixel text-xs text-nf-accent tracking-widest">
          NEUROFOLD
        </span>

        <div className="flex items-center gap-4">
          <ThemeToggle />

          <Link
            href="/app"
            className="font-pixel text-[10px] px-4 py-2 border-2 border-nf-accent text-nf-accent hover:bg-nf-accent hover:text-page-bg transition-colors duration-200"
          >
            LAUNCH APP
          </Link>
        </div>
      </div>
    </nav>
  );
}
