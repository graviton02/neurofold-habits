import type { Metadata } from "next";
import { Providers } from "./Providers";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "NeuroFold",
  description: "Level up your neuroplasticity",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-page-bg text-text-primary">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
