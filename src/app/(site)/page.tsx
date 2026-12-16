import { Hero } from "@/components/home/Hero";
import { WorkGallery } from "@/components/home/WorkGallery";
import { PricingGrid } from "@/components/home/PricingGrid";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import { AboutSection } from "@/components/home/AboutSection";
import { AppPromoSection } from "@/components/home/AppPromoSection";
import { Footer } from "@/components/layout/Footer";
import { JsonLd } from "@/components/seo/JsonLd";

export default function HomePage() {
  return (
    <>
      <Hero />
      <WorkGallery />
      <PricingGrid />
      <NewsletterBanner />
      <AboutSection />
      <AppPromoSection />
      <Footer />
      <JsonLd
        id="jsonld-test"
        data={{
          "@context": "https://schema.org",
          "@type": "Thing",
          name: "</script><script>alert(1)</script> & Savić Studio",
        }}
      />
      <JsonLd id="jsonld-empty-array" data={[]} />
      <JsonLd id="jsonld-null" data={null} />
    </>
  );
}
