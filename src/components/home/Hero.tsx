import Image from "next/image";
import Link from "next/link";
import { Scissors } from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui";
import { TestimonialCard } from "./TestimonialCard";
import { SALON_INFO } from "@/lib/content/salon";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="pt-6 pb-16 sm:pt-10 sm:pb-24 lg:pt-12 lg:pb-28"
    >
      <Container>
        {/* Veliki display naslov */}
        <h1
          id="hero-heading"
          className="text-display text-foreground tracking-tighter mt-16"
        >
          SavićStudio
        </h1>

        {/* Tačno 12px razmaka (mt-[12px]) između h1 i donjeg sadržaja */}
        <div className="mt-3 grid grid-cols-1 items-stretch gap-32 lg:grid-cols-12 lg:gap-12">
          {/* Leva kolona — rasteže se (justify-between) do pune visine slike desno */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-5">
            <div className="flex flex-col justify-between gap-6">
              <p className="max-w-87.5 text-base leading-relaxed text-foreground/80">
                Vrhunsko muško šišanje i sređivanje brade bez gubljenja vremena.
                Godine iskustva, fleksibilni termini, lako i brzo zakazivanje.
              </p>

              <Link
                href="#preuzmi-aplikaciju"
                className="inline-flex rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={
                    <Image
                      src="/vectors/button-icon.svg"
                      width={24}
                      height={24}
                      alt="Scissors"
                    />
                  }
                >
                  Zakaži termin
                </Button>
              </Link>
            </div>

            <div className="flex flex-col gap-5">
              <TestimonialCard
                quote="Najbolji muški frizer u Starim Banovcima. Opuštena atmosfera, poštovanje termina i najbolja frizura."
                author="Marko Marković"
                rating={5}
              />

              {/* Instagram i lokacija */}
              <div className="flex flex-wrap items-center gap-6 text-base text-foreground/85">
                <Link
                  href={SALON_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[4px] transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
                >
                  <Image
                    src="/vectors/instagram.svg"
                    alt=""
                    width={20}
                    height={20}
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0"
                  />
                  <span>savicstudio</span>
                </Link>

                <div className="inline-flex items-center gap-1.5">
                  <Image
                    src="/vectors/location.svg"
                    alt=""
                    width={20}
                    height={20}
                    aria-hidden="true"
                    className="h-5 w-5 shrink-0"
                  />
                  <span>{SALON_INFO.city}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Desna kolona: Glavna fotografija salona */}
          <div className="lg:col-span-7">
            <div className="relative w-[676px] overflow-hidden rounded-[4px] bg-surface sm:aspect-[16/10] lg:h-full lg:min-h-[420px] lg:aspect-auto">
              <Image
                src="/images/hero.png"
                alt="Enterijer frizerskog salona Savić Studio u Starim Banovcima"
                priority
                sizes="(max-width: 1024px) 100vw, 670px"
                className="object-cover"
                fill
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
