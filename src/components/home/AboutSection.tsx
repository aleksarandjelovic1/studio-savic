import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { TestimonialCard } from "./TestimonialCard";
import { StatCard } from "./StatCard";
import { SALON_INFO } from "@/lib/content/salon";

const GOOGLE_MAPS_URL = "https://www.google.com/maps";

export function AboutSection() {
  return (
    <section
      id="o-meni"
      aria-labelledby="about-heading"
      className="scroll-mt-24 py-16 sm:py-24 lg:py-28"
    >
      <Container>
        {/* 3 jednake flex kolone (bez grid-a) */}
        <div className="flex flex-col gap-6 lg:flex-row items-end">
          {/* KOLONA 1 (Leva): Naslov + Instagram blok + Lokacija i mapa */}
          <div className="flex flex-1 flex-col justify-between items-stretch">
            <h2
              id="about-heading"
              className="text-right font-display text-[96px] tracking-tighter font-medium leading-[0.98] text-foreground"
            >
              Strahinja
              <span className="block mb-[32px]">Savić</span>
            </h2>

            <div className="flex flex-col gap-[32px]">
              {/* Instagram blok */}
              <Link
                href={SALON_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-3 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                <div className="flex w-full justify-between items-end gap-2">
                  <div className="flex items-start gap-2 text-sm text-foreground/85 transition-colors group-hover:text-foreground sm:text-base">
                    <Image
                      src="/vectors/instagram.svg"
                      alt=""
                      width={24}
                      height={24}
                      aria-hidden="true"
                    />
                    <span>savicstudio</span>
                  </div>

                  <Image
                    src="/vectors/arrow.svg"
                    alt=""
                    width={24}
                    height={24}
                    aria-hidden="true"
                    className="mt-1 h-[24px] w-[24px] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>

                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] bg-surface max-h-[200px]">
                  <Image
                    src="/images/instagram-about.png"
                    alt="Radovi i objave sa Instagram profila @savicstudio"
                    fill
                    sizes="(max-width: 1024px) 100vw, 376px"
                    className="object-cover"
                  />
                </div>
              </Link>

              {/* Lokacija i mapa blok */}
              <Link
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-3 rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <Image
                      src="/vectors/location.svg"
                      alt=""
                      width={24}
                      height={24}
                      aria-hidden="true"
                    />
                    <div className="flex flex-col leading-tight">
                      <span className="text-[16px] font-normal text-foreground/80 transition-colors group-hover:text-foreground">
                        Pere Čodanovića 18
                      </span>
                      <span className="text-[16px] text-foreground/25">
                        {SALON_INFO.city}
                      </span>
                    </div>
                  </div>

                  <Image
                    src="/vectors/arrow.svg"
                    alt=""
                    width={14}
                    height={14}
                    aria-hidden="true"
                    className="mt-1 h-[24px] w-[24px] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>

                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[4px] bg-surface max-h-[200px]">
                  <Image
                    src="/images/map.png"
                    alt="Mapa lokacije salona Savić Studio — Pere Čodanovića 18, Stari Banovci"
                    fill
                    sizes="(max-width: 1024px) 100vw, 376px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
              </Link>
            </div>
          </div>

          {/* KOLONA 2 (Srednja): Portret Strahinje Savića u salonu */}
          <div className="flex flex-1 justify-end">
            <div className="relative min-h-[420px] w-[476px] h-[633px] overflow-hidden rounded-[4px] bg-surface">
              <Image
                src="/images/about-main.png"
                alt="Strahinja Savić — osnivač i frizer salona Savić Studio"
                fill
                sizes="(max-width: 1024px) 100vw, 476px"
                className="object-cover"
              />
            </div>
          </div>

          {/* KOLONA 3 (Desna): TestimonialCard + 2 StatCard bloka */}
          <div className="flex flex-1 flex-col justify-stretch">
            <TestimonialCard
              quote="Lokal je odlično sredjen, usluga profesionalna, a frizer je legenda!"
              author="Marko Marković"
              rating={5}
              className="mb-[48px]"
            />

            <div className="flex flex-col gap-6">
              <StatCard
                iconSrc="/vectors/people.svg"
                value="1000"
                showPlus
                label="zadovoljnih klijenata"
                withBottomBorder
              />

              <StatCard
                iconSrc="/vectors/calendar.svg"
                value="4"
                showPlus
                label="godina iskustva"
                withBottomBorder
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
