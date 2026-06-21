import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/home/HeroSection";
import WhatWeMeasureSection from "@/components/home/WhatWeMeasureSection";
import HowItWorksSection from "@/components/home/HowItWorksSection";
import PrivacySection from "@/components/home/PrivacySection";
import ConsentSection from "@/components/home/ConsentSection";
import CTASection from "@/components/home/CTASection";
import Footer from "@/components/layout/Footer";

export default function Home() {
  return (
    <>
      <Navbar />

      <HeroSection />

      <WhatWeMeasureSection />

      <HowItWorksSection />

      <PrivacySection />

      <ConsentSection />

      <CTASection />

      <Footer />
    </>
  );
}