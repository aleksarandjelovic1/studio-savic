import Image from "next/image";
import { Container } from "@/components/layout/Container";

export function WorkGallery() {
  return (
    <section
      id="moj-rad"
      aria-labelledby="work-gallery-heading"
      className="scroll-mt-24 py-16 sm:py-24 lg:py-28"
    >
      <Container>
        {/* Gornji deo: Naslov + opis levo, barber-sign.svg desno */}
        <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div className="">
            <h2
              id="work-gallery-heading"
              className="font-display text-[88px] font-medium leading-[0.9] tracking-tighter text-foreground sm:text-5xl lg:text-[88px]"
            >
              Kako bi{" "}
              <span className="inline-block border-b-[3px] border-brand text-brand">
                Vaša frizura
              </span>
              <span className="block ml-16">mogla da izgleda?</span>
            </h2>

            <p className="mt-5 max-w-125 text-sm leading-relaxed text-foreground/75 sm:ml-14 sm:text-base">
              Od 2022. godine težim da zadovoljim želje i zahteve svojih
              klijenata. Ovo je samo deo njih, na kome bi se mogao pronaći baš
              ti.
            </p>
          </div>

          {/* Berberski znak sa desne strane */}
          <div className="self-end md:self-start md:pt-1 relative top-[-80px]">
            <Image
              src="/vectors/barber-sign.svg"
              alt="Berberski znak Savić Studio"
              width={300}
              height={370}
            />
          </div>
        </div>

        {/* Donji deo: Kompozitni prikaz frizura (hairstyles.png) */}
        <div className="mt-10 sm:mt-12 lg:mt-14">
          <div className="overflow-hidden rounded-[4px]">
            <Image
              src="/images/hairstyles.png"
              alt="Primeri muških frizura i fade prelaza urađenih u salonu Savić Studio"
              width={1176}
              height={780}
              sizes="(max-width: 1176px) 100vw, 1176px"
              className="h-auto w-full object-contain"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
