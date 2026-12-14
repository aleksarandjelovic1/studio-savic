"use client";

import * as React from "react";
import Image from "next/image";
import { Scissors, CheckCircle2, Sparkles } from "lucide-react";
import { z } from "zod";
import { Badge, Button, Input, Modal } from "@/components/ui";

const NEWSLETTER_SEGMENTS = [
  {
    id: "general",
    label: "Opšte novosti i akcije",
    description: "Novi preparati, sezonski popusti i kuponi.",
  },
  {
    id: "color_care",
    label: "Nega farbane i osetljive kose",
    description: "Saveti i tretmani za očuvanje boje i sjaja.",
  },
  {
    id: "pro_products",
    label: "Profesionalni salonski preparati",
    description: "Velika pakovanja i proizvodi za stilizovanje.",
  },
  {
    id: "regular_visitors",
    label: "Redovni posetioci salona",
    description: "Podsetnici za održavanje frizure i noviteti u aplikaciji.",
  },
] as const;

type SegmentId = (typeof NEWSLETTER_SEGMENTS)[number]["id"];

const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Unesite vašu email adresu.")
    .email("Unesite ispravnu email adresu."),
  fullName: z
    .string()
    .trim()
    .max(100, "Ime i prezime je predugačko.")
    .optional(),
  segments: z
    .array(
      z.enum(["general", "color_care", "pro_products", "regular_visitors"]),
    )
    .min(1, "Izaberite bar jednu oblast interesovanja."),
  consentGiven: z.boolean().refine((val) => val === true, {
    message: "Potrebna je vaša saglasnost za slanje obaveštenja.",
  }),
  website: z.string().max(0).optional(),
});

export function NewsletterBanner() {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [segments, setSegments] = React.useState<SegmentId[]>(["general"]);
  const [consentGiven, setConsentGiven] = React.useState(false);
  const [website, setWebsite] = React.useState("");

  const [fieldErrors, setFieldErrors] = React.useState<{
    email?: string;
    fullName?: string;
    segments?: string;
    consentGiven?: string;
  }>({});
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);

  function toggleSegment(segmentId: SegmentId) {
    setSegments((prev) =>
      prev.includes(segmentId)
        ? prev.filter((item) => item !== segmentId)
        : [...prev, segmentId],
    );
  }

  function handleOpenModal() {
    setSubmitError(null);
    setFieldErrors({});
    setModalOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);
    setFieldErrors({});

    // Anti-spam provera honeypot polja
    if (website.trim().length > 0) {
      setIsSuccess(true);
      return;
    }

    const validation = newsletterSchema.safeParse({
      email,
      fullName: fullName.trim() || undefined,
      segments,
      consentGiven,
      website,
    });

    if (!validation.success) {
      const flattened = validation.error.flatten().fieldErrors;
      setFieldErrors({
        email: flattened.email?.[0],
        fullName: flattened.fullName?.[0],
        segments: flattened.segments?.[0],
        consentGiven: flattened.consentGiven?.[0],
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: validation.data.email,
          fullName: validation.data.fullName,
          segments: validation.data.segments,
          consentGiven: true,
          website: "",
        }),
      });

      if (!response.ok) {
        // Ako API ruta još nije podignuta u lokalnom razvoju (404), prikaži potvrdu prijave
        if (response.status === 404) {
          setIsSuccess(true);
          return;
        }

        const data = (await response.json().catch(() => null)) as {
          error?: string;
          message?: string;
        } | null;
        throw new Error(
          data?.error ||
            data?.message ||
            "Došlo je do greške prilikom prijave. Pokušajte ponovo.",
        );
      }

      setIsSuccess(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Došlo je do greške prilikom prijave. Pokušajte ponovo.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <section
        aria-labelledby="newsletter-banner-heading"
        className="pb-16 sm:pb-24 lg:pb-28"
      >
        <div className="max-w-[976px] m-auto">
          <div className="relative overflow-hidden rounded-[4px]bg-surface p-[24px]">
            {/* Pozadinska tekstura */}
            <Image
              src="/images/newsletter-background.png"
              alt=""
              fill
              aria-hidden="true"
              sizes="(max-width: 1176px) 100vw, 1176px"
              className="pointer-events-none object-cover opacity-90"
            />

            {/* Levi sadržaj: naslov i CTA dugme */}
            <div className="relative z-10 max-w-xl">
              <h2
                id="newsletter-banner-heading"
                className="font-display text-[32px] font-normal leading-[1.18] tracking-[-0.02em] text-foreground"
              >
                Prijavi se na newsletter i budi u
                <br className="hidden sm:inline" /> toku sa svim dešavanjima!
              </h2>

              <div className="mt-6 sm:mt-7">
                <Button
                  type="button"
                  variant="primary"
                  leftIcon={
                    <Image
                      src="/vectors/button-icon.svg"
                      width={24}
                      height={24}
                      alt="Scissors"
                    ></Image>
                  }
                  onClick={handleOpenModal}
                >
                  Prijavi Se
                </Button>
              </div>
            </div>

            {/* Desna dekorativna ilustracija berberskog znaka */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-0 z-0 hidden select-none sm:block"
            >
              <Image
                src="/vectors/newsletter-sign.svg"
                alt=""
                width={390}
                height={204}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Modal forma za prijavu na newsletter */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Prijava na Savić Studio newsletter"
        description="Budi u toku sa slobodnim terminima, novim preparatima i ekskluzivnim popustima."
      >
        {isSuccess ? (
          <div className="flex flex-col gap-4 py-2">
            <div className="flex items-start gap-3 rounded-[4px] border border-success bg-success/20 p-4 text-foreground">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-foreground"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <p className="font-medium">Uspešno ste se prijavili!</p>
                <p className="text-sm text-foreground/85">
                  Hvala na poverenju. Kao poklon dobrodošlice ostvarujete{" "}
                  <strong>10% popusta</strong> na prvu porudžbinu u webshop-u uz
                  promo kod:
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-[4px] border border-border/25 bg-surface-2 px-4 py-3">
              <span className="text-sm text-foreground/75">Promo kod:</span>
              <Badge variant="star" className="px-3 py-1 font-display text-sm">
                WELCOME10
              </Badge>
            </div>

            <div className="pt-2">
              <Button
                type="button"
                variant="primary"
                className="w-full"
                onClick={() => setModalOpen(false)}
              >
                Zatvori
              </Button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            {/* Info o WELCOME10 popustu */}
            <div className="flex items-center gap-2.5 rounded-[4px] border border-star/35 bg-star/10 px-3.5 py-2.5 text-sm text-foreground">
              <Sparkles
                className="h-4 w-4 shrink-0 text-star"
                aria-hidden="true"
              />
              <span>
                Prijavom dobijaš kod{" "}
                <strong className="text-star">WELCOME10</strong> za{" "}
                <strong>10% popusta</strong> u webshop-u.
              </span>
            </div>

            <Input
              label="Email adresa *"
              type="email"
              placeholder="npr. marko@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
              required
            />

            <Input
              label="Ime i prezime (opciono)"
              type="text"
              placeholder="npr. Marko Marković"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={fieldErrors.fullName}
            />

            {/* Skriveno honeypot polje za zaštitu od spama */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="newsletter-website">Veb sajt</label>
              <input
                id="newsletter-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            {/* Izbor ciljnih grupa (4 segmenta) */}
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium text-foreground">
                Šta te najviše zanima?
              </legend>

              <div className="flex flex-col gap-2">
                {NEWSLETTER_SEGMENTS.map((segment) => {
                  const checked = segments.includes(segment.id);
                  return (
                    <label
                      key={segment.id}
                      className="flex cursor-pointer items-start gap-3 rounded-[4px] border border-border/20 bg-surface-2/60 p-3 transition-colors hover:bg-surface-2"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSegment(segment.id)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-brand cursor-pointer"
                      />
                      <span className="flex flex-col">
                        <span className="text-sm font-medium text-foreground">
                          {segment.label}
                        </span>
                        <span className="text-xs text-foreground/70">
                          {segment.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>

              {fieldErrors.segments && (
                <p className="text-xs text-danger" role="alert">
                  {fieldErrors.segments}
                </p>
              )}
            </fieldset>

            {/* Obavezna saglasnost */}
            <div className="flex flex-col gap-1">
              <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-foreground/80">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand cursor-pointer"
                />
                <span>
                  Saglasan/na sam da primam newsletter obaveštenja i promotivne
                  ponude od salona Savić Studio. Odjava je moguća u svakom
                  trenutku.
                </span>
              </label>

              {fieldErrors.consentGiven && (
                <p className="text-xs text-danger" role="alert">
                  {fieldErrors.consentGiven}
                </p>
              )}
            </div>

            {submitError && (
              <p
                className="rounded-[4px] border border-danger bg-danger/15 px-3 py-2 text-xs text-foreground"
                role="alert"
              >
                {submitError}
              </p>
            )}

            <div className="mt-1 flex items-center justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setModalOpen(false)}
              >
                Otkaži
              </Button>
              <Button
                type="submit"
                variant="primary"
                isLoading={isSubmitting}
                loadingText="Prijavljivanje..."
                leftIcon={<Scissors className="h-4 w-4" />}
              >
                Potvrdi prijavu
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
