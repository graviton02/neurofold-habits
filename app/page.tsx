"use client";

import { LandingNav } from "@/components/landing/LandingNav";
import { HeroSection } from "@/components/landing/HeroSection";
import { StatSystemSection } from "@/components/landing/StatSystemSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { DemoPreviewSection } from "@/components/landing/DemoPreviewSection";
import { FooterCtaSection } from "@/components/landing/FooterCtaSection";

export default function LandingPage() {
  return (
    <main className="overflow-x-hidden bg-page-bg">
      <LandingNav />
      <HeroSection />
      <StatSystemSection />
      <HowItWorksSection />
      <DemoPreviewSection />
      <FooterCtaSection />
    </main>
  );
}
