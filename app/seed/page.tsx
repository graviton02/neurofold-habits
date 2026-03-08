"use client";

export const dynamic = "force-dynamic";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";

export default function SeedPage() {
  const seed = useMutation(api.seed.seedActions);
  const [status, setStatus] = useState<string | null>(null);

  const handleSeed = async () => {
    try {
      const result = await seed();
      setStatus(result);
    } catch (e) {
      setStatus(`Error: ${e instanceof Error ? e.message : "Unknown error"}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0a0a] gap-4">
      <h1 className="font-pixel text-sm text-cyan-400">NEUROFOLD SEED</h1>
      <button
        onClick={handleSeed}
        className="font-pixel text-xs text-cyan-400 border-2 border-cyan-400 px-6 py-3 hover:bg-cyan-400/10 transition-colors"
      >
        SEED DATABASE
      </button>
      {status && (
        <p className="font-mono-data text-sm text-white/60 mt-2">{status}</p>
      )}
      <a href="/app" className="font-mono-data text-xs text-white/30 hover:text-white/60 mt-4">
        ← Back to Dashboard
      </a>
    </div>
  );
}
