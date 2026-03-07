"use client";

import { ThemeProvider } from "@/lib/theme";
import { ConvexClientProvider } from "./ConvexClientProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ConvexClientProvider>{children}</ConvexClientProvider>
    </ThemeProvider>
  );
}
