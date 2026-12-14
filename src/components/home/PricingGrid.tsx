import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { SALON_SERVICES, type SalonService } from "@/lib/content/services";

const SERVICE_IMAGES: Record<string, string> = {
  fade: "/images/cenovnik-1.png",
  "fade-brada": "/images/cenovnik-2.png",
  "sredjivanje-brade": "/images/cenovnik-3.png",
  "klasicno-sisanje": "/images/cenovnik-4.png",
  "klasicno-brada": "/images/cenovnik-5.png",
};

function formatDurationCompact(duration: string): string {
  return duration.replace(/\s+/g, "");
}

interface ServiceCardProps {
  service: SalonService;
  imageSrc: string;
  featured?: boolean;
}

function ServiceCard({
  service,
  imageSrc,
  featured = false,
}: ServiceCardProps) {
  const durationLabel = formatDurationCompact(service.duration);

  return (
    <article
      className={
        featured
          ? "group relative aspect-square w-full overflow-hidden rounded-[4px] bg-surface font-display lg:h-[576px] lg:w-[576px]"
          : "group relative aspect-square w-full overflow-hidden rounded-[4px] bg-surface font-display lg:h-[276px] lg:w-[276px]"
      }
    >
      <Image
        src={imageSrc}
        alt={`${service.name} — Savić Studio`}
        fill
        sizes={
          featured
            ? "(max-width: 1024px) 100vw, 576px"
            : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 276px"
        }
        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />

      {/* Sadržaj kartice na dnu: levo naziv i cena (din u text-brand), desno trajanje (text-star) */}
      <div
        className={
          featured
            ? "absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 sm:p-7"
            : "absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5"
        }
      >
        <div className="flex flex-col">
          <h3
            className={
              featured
                ? "font-display text-[32px] font-normal text-foreground/80  tracking-tighter leading-8 mb-[4px]"
                : "font-display text-[20px] font-normal text-foreground/80 tracking-tighter leading-5 mb-[4px]"
            }
          >
            {service.name}
          </h3>

          <p
            className={
              featured
                ? "font-display text-[64px] font-medium leading-none tracking-tighter text-foreground"
                : "font-display text-[32px] font-medium leading-none tracking-tighter text-foreground"
            }
          >
            <span>{service.price}</span>
            <span
              className={
                featured
                  ? "ml-0.5 font-display text-[40px] font-normal text-brand"
                  : "ml-0.5 font-display text-[20px] font-normal text-brand"
              }
            >
              din
            </span>
          </p>
        </div>

        <p
          className={
            featured
              ? "font-display text-[32px] font-normal leading-none text-star tracking-tighter"
              : "font-display text-[16px] font-normal leading-none text-star tracking-tighter"
          }
        >
          {durationLabel}
        </p>
      </div>
    </article>
  );
}

export function PricingGrid() {
  const [featuredService, ...otherServices] = SALON_SERVICES;

  return (
    <section
      id="cenovnik"
      aria-labelledby="pricing-heading"
      className="relative scroll-mt-24 py-16 font-display sm:py-24 lg:py-28"
    >
      {/* Dodatno sidro za link "Usluge" iz navigacije */}
      <span id="usluge" aria-hidden="true" className="scroll-mt-24" />

      <Container>
        {/* Centrirano zaglavlje sekcije */}
        <div className="mx-auto mb-[80px] flex max-w-xl flex-col items-center text-center">
          <h2
            id="pricing-heading"
            className="text-section tracking-tighter text-foreground"
          >
            Cenovnik
          </h2>

          <p className="mt-1 max-w-[480px] font-display leading-relaxed text-foreground/80">
            Bez skrivenih troškova i gubljenja vremena. Izaberi uslugu koja ti
            odgovara, pronađi i rezerviši svoj termin u našoj aplikaciji.
          </p>
        </div>

        {/* Levo: 1 kartica (576x576) + Desno: 4 kartice (276x276) sa gap-[24px] */}
        <div className="flex flex-col gap-[24px] lg:flex-row lg:items-start">
          {featuredService && (
            <ServiceCard
              service={featuredService}
              imageSrc={
                SERVICE_IMAGES[featuredService.id] || "/images/cenovnik-1.png"
              }
              featured
            />
          )}

          <div className="grid grid-cols-1 gap-[24px] sm:grid-cols-2">
            {otherServices.map((service, index) => (
              <ServiceCard
                key={service.id}
                service={service}
                imageSrc={
                  SERVICE_IMAGES[service.id] ||
                  `/images/cenovnik-${index + 2}.png`
                }
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
