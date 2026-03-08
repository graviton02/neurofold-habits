import type { Metadata } from "next";
import "@/app/globals.css";

export const dynamic = "force-dynamic";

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
      <body className="bg-page-bg text-text-primary">{children}</body>
    </html>
  );
}
