import { Hero } from "@/components/home/Hero";
import { NewsletterBanner } from "@/components/home/NewsletterBanner";
import { PricingGrid } from "@/components/home/PricingGrid";
import { WorkGallery } from "@/components/home/WorkGallery";

export default function HomePage() {
  return (
    <>
      <Hero />
      <WorkGallery />
      <PricingGrid />
      <NewsletterBanner />
    </>
  );
}
