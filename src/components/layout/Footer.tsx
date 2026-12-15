"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "./Container";
import { SALON_INFO } from "@/lib/content/salon";

const GOOGLE_MAPS_URL = "https://www.google.com/maps";

const FOOTER_NAV_ITEMS = [
  { label: "Moj rad", href: "/#moj-rad" },
  { label: "Usluge", href: "/#usluge" },
  { label: "Cenovnik", href: "/#cenovnik" },
  { label: "O meni", href: "/#o-meni" },
];

function formatSerbiaTime(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Belgrade",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(date);
}

export function Footer() {
  const [serbiaTime, setSerbiaTime] = React.useState<string>("");

  React.useEffect(() => {
    const updateClock = () => {
      setSerbiaTime(formatSerbiaTime(new Date()));
    };

    updateClock();
    const intervalId = window.setInterval(updateClock, 1000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, []);

  return (
    <footer className="relative w-full overflow-hidden bg-background pt-16 pb-8 sm:pt-24 sm:pb-10 lg:pt-28">
      {/* Beskonačni horizontalni marquee iza donje polovine fotografije (z-0) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-20 z-0 overflow-hidden select-none sm:bottom-24 lg:bottom-28"
      >
        <div className="animate-marquee">
          <Image
            src="/vectors/marquee.svg"
            alt=""
            width={1920}
            height={260}
            className="h-36 w-auto max-w-none shrink-0 sm:h-48 lg:h-64"
          />
          <Image
            src="/vectors/marquee.svg"
            alt=""
            width={1920}
            height={260}
            className="h-36 w-auto max-w-none shrink-0 sm:h-48 lg:h-64"
          />
        </div>
      </div>

      <Container className="relative z-10">
        {/* Gornji deo futera: 5 kolona u flex-row poravnatih uz gornju ivicu */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-start lg:justify-between lg:gap-8">
          {/* 1. Sat uživo (Srbija) + Strahinja Savić */}
          <div className="flex flex-col items-start">
            <time
              aria-label="Trenutno vreme u Srbiji"
              suppressHydrationWarning
              className="text-[24px] tabular-nums tracking-tight text-star/45"
            >
              {serbiaTime || "\u00A0"}
            </time>

            <p className="mt-1 font-display text-2xl leading-[100%] tracking-tighter text-foreground sm:text-[32px]">
              Strahinja
              <span className="block">Savić</span>
            </p>
          </div>

          {/* 2. Fotografija 376x520 (prekriva marquee u pozadini) */}
          <div className="relative z-10 w-full max-w-[376px] shrink-0 overflow-hidden rounded-[4px] bg-surface aspect-[376/520] lg:h-[520px] lg:w-[376px]">
            <Image
              src="/images/376-520-footer.png"
              alt="Strahinja Savić sa sertifikatom — Savić Studio"
              width={376}
              height={520}
              sizes="(max-width: 1024px) 100vw, 376px"
              className="h-full w-full object-cover"
            />
          </div>

          {/* 3. Navigacioni linkovi */}
          <nav
            aria-label="Navigacija u podnožju"
            className="flex flex-col items-start gap-4"
          >
            {FOOTER_NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-[4px] font-sans text-[18px] font-normal text-foreground transition-colors hover:text-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* 4. Instagram blok */}
          <Link
            href={SALON_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-start rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            <Image
              src="/vectors/instagram.svg"
              alt=""
              width={32}
              height={32}
              aria-hidden="true"
              className="shrink-0"
            />

            <span className="mt-[32px] mb-[6px] leading-[100%] font-sans text-[18px] font-normal text-foreground transition-colors group-hover:text-foreground/80">
              savicstudio
            </span>
            <span className="font-sans leading-[100%] text-[18px] font-normal text-foreground/45">
              Instagram
            </span>
          </Link>

          {/* 5. Lokacija blok (otvara Google Maps) */}
          <Link
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col items-start rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            <Image
              src="/vectors/location.svg"
              alt=""
              width={32}
              height={32}
              aria-hidden="true"
              className="hrink-0"
            />

            <span className="mt-[32px] mb-[6px] leading-[100%] font-sans text-[18px] font-normal text-foreground transition-colors group-hover:text-foreground/80">
              Pere Čodanovića 18
            </span>
            <span className="font-sans leading-[100%] text-[18px] font-normal text-foreground/45">
              {SALON_INFO.city}
            </span>
          </Link>
        </div>

        {/* Donji red: Copyright i autori */}
        <div className="mt-20 flex flex-col items-center justify-between gap-3 text-[15px] font-sans text-foreground/45 sm:mt-28 sm:flex-row lg:mt-36">
          <p>©2026 Hairstudio Savić</p>

          <p>
            Made by <span className="underline">Lazar Savić</span> &amp;{" "}
            <span className="underline">Aleksa Ranđelović</span>
          </p>

          <p>
            {SALON_INFO.city}, {SALON_INFO.country}
          </p>
        </div>
      </Container>
    </footer>
  );
}
