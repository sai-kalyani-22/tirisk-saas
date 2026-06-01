import PageTransition from "@/components/ui/PageTransition";
import HeroSection from "@/components/home/HeroSection";
import CaseStudyStrip from "@/components/home/CaseStudyStrip";
import FeatureGrid from "@/components/home/FeatureGrid";
import CtaSection from "@/components/home/CtaSection";

export default function HomePage() {
  return (
    <PageTransition>
      <HeroSection />
      <CaseStudyStrip />
      <FeatureGrid />
      <CtaSection />
    </PageTransition>
  );
}
