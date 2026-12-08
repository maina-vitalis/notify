import { AdminPortalSection } from "../components/admin-portal-section";
import { AudienceSection } from "../components/audience-section";
import { DownloadCtaSection } from "../components/download-cta-section";
import { FaqSection } from "../components/faq-section";
import { FeaturesSection } from "../components/features-section";
import { HeroSection } from "../components/hero-section";
import { HowItWorksSection } from "../components/how-it-works-section";
import { PrioritySection } from "../components/priority-section";

export function LandingScreen() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <PrioritySection />
      <HowItWorksSection />
      <AudienceSection />
      <AdminPortalSection />
      <FaqSection />
      <DownloadCtaSection />
    </>
  );
}
