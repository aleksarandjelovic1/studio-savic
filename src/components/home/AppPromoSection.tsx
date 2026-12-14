import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/layout/Container";
import { SALON_INFO } from "@/lib/content/salon";

export function AppPromoSection() {
  return (
    <section
      id="preuzmi-aplikaciju"
      aria-labelledby="app-promo-heading"
      className="scroll-mt-24 py-16 sm:py-24 lg:py-28"
    >
      <Container>
        <div className="flex flex-col">
          {/* Gornji levi blok: Naslov, opis i App Store / Google Play dugmad */}
          <div className="relative z-10">
            <h2
              id="app-promo-heading"
              className="text-section tracking-tighter text-foreground"
            >
              Zakaži svoj termin
            </h2>

            <p className="mt-4 max-w-[470px] text-[16px] leading-[155%] text-foreground/80 sm:text-[16px] ">
              Zaboravi na zvanje telefonom i čekanje na odgovor. Preuzmi
              aplikaciju, pogledaj slobodne termine u realnom vremenu, izaberi
              uslugu i rezerviši svoje šišanje.
            </p>

            {/* App Store i Google Play dugmad */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href={SALON_INFO.appStoreUrl}
                target={
                  SALON_INFO.appStoreUrl.startsWith("http")
                    ? "_blank"
                    : undefined
                }
                rel={
                  SALON_INFO.appStoreUrl.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                aria-label="Preuzmi Savić Studio aplikaciju na App Store prodavnici"
                className="inline-flex h-12 items-center gap-3 rounded-[4px] bg-brand px-4 text-foreground transition-colors duration-150 hover:bg-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <Image
                  src="/vectors/apple.svg"
                  alt=""
                  width={22}
                  height={26}
                  aria-hidden="true"
                  className="shrink-0"
                />
                <span className="flex flex-col text-left leading-none">
                  <span className="text-[12px] font-normal tracking-wide text-foreground/80">
                    Download on the
                  </span>
                  <span className="mt-0.5 text-[16px] font-semibold tracking-tight text-foreground">
                    App Store
                  </span>
                </span>
              </Link>

              <Link
                href={SALON_INFO.playStoreUrl}
                target={
                  SALON_INFO.playStoreUrl.startsWith("http")
                    ? "_blank"
                    : undefined
                }
                rel={
                  SALON_INFO.playStoreUrl.startsWith("http")
                    ? "noopener noreferrer"
                    : undefined
                }
                aria-label="Preuzmi Savić Studio aplikaciju na Google Play prodavnici"
                className="inline-flex h-12 items-center gap-3 rounded-[4px] bg-brand px-4 text-foreground transition-colors duration-150 hover:bg-brand-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <Image
                  src="/vectors/google-play.svg"
                  alt=""
                  width={23}
                  height={26}
                  aria-hidden="true"
                  className="shrink-0"
                />
                <span className="flex flex-col text-left leading-none">
                  <span className="text-[12px] font-normal uppercase tracking-wider text-foreground/80">
                    GET IT ON
                  </span>
                  <span className="mt-0.5 text-[16px] font-semibold tracking-tight text-foreground">
                    Google Play
                  </span>
                </span>
              </Link>
            </div>
          </div>

          {/* Donji desni blok: Vizual mobilne aplikacije 776x400 */}
          <div className="mt-10 self-end lg:-mt-8">
            <div className="relative w-full overflow-hidden rounded-[4px] lg:h-[500px] lg:w-[776px]">
              <Image
                src="/images/776-400-cta.png"
                alt="Prikaz mobilne aplikacije Savić Studio za brzo zakazivanje termina"
                width={776}
                height={400}
                sizes="(max-width: 1024px) 100vw, 776px"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
