import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Home,
  Store,
} from "lucide-react";
import { Container } from "@/components/layout/Container";
import { Button, Badge } from "@/components/ui";
import { createAdminClient } from "@/lib/supabase/admin";
import { SALON_INFO } from "@/lib/content/salon";
import type { Database } from "@/types/database";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Odjava sa newsletter-a",
  description:
    "Upravljanje prijavom i odjava sa Savić Studio newsletter obaveštenja.",
  robots: {
    index: false,
    follow: false,
  },
};

type SubscriberStatus = Database["public"]["Enums"]["subscriber_status"];

type UnsubscribeOutcome =
  | { kind: "success"; maskedEmail: string | null }
  | { kind: "already_unsubscribed"; maskedEmail: string | null }
  | { kind: "invalid_token" }
  | { kind: "not_found" }
  | { kind: "error" };

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function maskEmailAddress(rawEmail: string | null | undefined): string | null {
  if (!rawEmail) return null;
  const trimmed = rawEmail.trim().toLowerCase();
  const atIndex = trimmed.indexOf("@");
  if (atIndex <= 0) return null;

  const localPart = trimmed.slice(0, atIndex);
  const domainPart = trimmed.slice(atIndex + 1);
  if (!domainPart) return null;

  const visiblePrefix = localPart.slice(0, Math.min(2, localPart.length));
  return `${visiblePrefix}***@${domainPart}`;
}

function extractTokenParam(
  rawToken: string | string[] | undefined,
): string | null {
  if (!rawToken) return null;
  const value = Array.isArray(rawToken) ? rawToken[0] : rawToken;
  if (typeof value !== "string") return null;

  const trimmed = value.trim();
  if (!trimmed) return null;

  try {
    return decodeURIComponent(trimmed).trim();
  } catch {
    return trimmed;
  }
}

async function blacklistEmailInBrevo(email: string): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    return false;
  }

  try {
    const response = await fetch(
      `https://api.brevo.com/v3/contacts/${encodeURIComponent(email)}`,
      {
        method: "PUT",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": apiKey,
        },
        body: JSON.stringify({
          emailBlacklisted: true,
        }),
      },
    );

    if (!response.ok) {
      const errBody = await response.text().catch(() => "");
      console.error("[/newsletter/odjava] Brevo odjava greška:", {
        status: response.status,
        body: errBody,
      });
      return false;
    }

    return true;
  } catch (err) {
    console.error("[/newsletter/odjava] Brevo fetch izuzetak:", err);
    return false;
  }
}

async function processUnsubscribe(
  token: string | null,
): Promise<UnsubscribeOutcome> {
  if (!token) {
    return { kind: "invalid_token" };
  }

  const isUuid = UUID_REGEX.test(token);
  const normalizedEmail = token.toLowerCase();
  const isEmailFallback = !isUuid && EMAIL_REGEX.test(normalizedEmail);

  if (!isUuid && !isEmailFallback) {
    return { kind: "invalid_token" };
  }

  try {
    const admin = createAdminClient();

    const query = admin
      .from("newsletter_subscribers")
      .select("id, email, status");

    const { data: subscriber, error: fetchError } = isUuid
      ? await query.eq("id", token).maybeSingle()
      : await query.eq("email", normalizedEmail).maybeSingle();

    if (fetchError) {
      throw new Error(
        `Supabase select greška: ${fetchError.message} (code: ${fetchError.code ?? "n/a"})`,
      );
    }

    if (!subscriber) {
      if (isEmailFallback) {
        await blacklistEmailInBrevo(normalizedEmail);
        return {
          kind: "success",
          maskedEmail: maskEmailAddress(normalizedEmail),
        };
      }
      return { kind: "not_found" };
    }

    const maskedEmail = maskEmailAddress(subscriber.email);
    const currentStatus: SubscriberStatus = subscriber.status;

    if (currentStatus === "unsubscribed") {
      return {
        kind: "already_unsubscribed",
        maskedEmail,
      };
    }

    const { error: updateError } = await admin
      .from("newsletter_subscribers")
      .update({
        status: "unsubscribed",
        brevo_synced: false,
      })
      .eq("id", subscriber.id);

    if (updateError) {
      throw new Error(
        `Supabase update greška: ${updateError.message} (code: ${updateError.code ?? "n/a"})`,
      );
    }

    const brevoSynced = await blacklistEmailInBrevo(subscriber.email);

    if (brevoSynced) {
      const { error: syncError } = await admin
        .from("newsletter_subscribers")
        .update({ brevo_synced: true })
        .eq("id", subscriber.id);

      if (syncError) {
        console.error(
          "[/newsletter/odjava] Greška pri ažuriranju brevo_synced:",
          syncError,
        );
      }
    }

    return {
      kind: "success",
      maskedEmail,
    };
  } catch (err) {
    console.error("[/newsletter/odjava] Greška pri obradi odjave:", err);

    if (isEmailFallback) {
      await blacklistEmailInBrevo(normalizedEmail);
      return {
        kind: "success",
        maskedEmail: maskEmailAddress(normalizedEmail),
      };
    }

    return { kind: "error" };
  }
}

interface UnsubscribePageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export default async function NewsletterUnsubscribePage({
  searchParams,
}: UnsubscribePageProps) {
  const resolvedParams = await searchParams;
  const token = extractTokenParam(resolvedParams.token);
  const outcome = await processUnsubscribe(token);

  const isPositiveState =
    outcome.kind === "success" || outcome.kind === "already_unsubscribed";

  const headingText = (() => {
    switch (outcome.kind) {
      case "success":
        return "Uspešno ste se odjavili sa newsletter-a";
      case "already_unsubscribed":
        return "Ova email adresa je već odjavljena";
      case "invalid_token":
      case "not_found":
        return "Link za odjavu nije važeći";
      case "error":
        return "Trenutno nismo uspeli da obradimo odjavu";
    }
  })();

  const descriptionText = (() => {
    switch (outcome.kind) {
      case "success":
        return outcome.maskedEmail
          ? `Adresa ${outcome.maskedEmail} je uklonjena sa aktivne liste i više neće primati promotivne poruke od salona ${SALON_INFO.name}. Ako se predomislite, možete se ponovo prijaviti na početnoj stranici.`
          : `Vaša email adresa je uklonjena sa aktivne liste i više neće primati promotivne poruke od salona ${SALON_INFO.name}. Ako se predomislite, možete se ponovo prijaviti na početnoj stranici.`;
      case "already_unsubscribed":
        return outcome.maskedEmail
          ? `Adresa ${outcome.maskedEmail} je već ranije odjavljena sa ${SALON_INFO.name} newsletter obaveštenja i nije bilo novih promena.`
          : `Vaša email adresa je već ranije odjavljena sa ${SALON_INFO.name} newsletter obaveštenja.`;
      case "invalid_token":
      case "not_found":
        return `Link za odjavu je nepotpun, neispravan ili je vaša prijava već uklonjena. Ukoliko i dalje primate obaveštenja salona ${SALON_INFO.name}, javite nam se putem Instagram profila ${SALON_INFO.instagramHandle}.`;
      case "error":
        return `Došlo je do privremene greške pri povezivanju sa serverom. Pokušajte ponovo za nekoliko trenutaka ili nas kontaktirajte na Instagramu (${SALON_INFO.instagramHandle}).`;
    }
  })();

  return (
    <section
      aria-labelledby="unsubscribe-heading"
      className="py-16 sm:py-24 lg:py-28"
    >
      <Container>
        <div className="mx-auto max-w-xl rounded-[4px] border border-border/15 bg-surface px-6 py-10 text-center sm:px-10 sm:py-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[4px] border border-border/15 bg-surface-2">
            {isPositiveState ? (
              <CheckCircle2
                className="h-7 w-7 text-success"
                aria-hidden="true"
              />
            ) : (
              <AlertTriangle
                className="h-7 w-7 text-danger"
                aria-hidden="true"
              />
            )}
          </div>

          <div className="mt-4 flex justify-center">
            {outcome.kind === "success" && (
              <Badge variant="success">Odjava potvrđena</Badge>
            )}
            {outcome.kind === "already_unsubscribed" && (
              <Badge variant="outline">Već odjavljeno</Badge>
            )}
            {(outcome.kind === "invalid_token" ||
              outcome.kind === "not_found") && (
              <Badge variant="danger">Nevažeći link</Badge>
            )}
            {outcome.kind === "error" && (
              <Badge variant="danger">Greška u obradi</Badge>
            )}
          </div>

          <h1
            id="unsubscribe-heading"
            className="mt-4 font-display text-2xl font-medium tracking-tight text-foreground sm:text-3xl"
          >
            {headingText}
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-foreground/75 sm:text-base">
            {descriptionText}
          </p>

          {outcome.kind === "error" && token && (
            <div className="mt-6 flex justify-center">
              <Link
                href={`/newsletter/odjava?token=${encodeURIComponent(token)}`}
                className="inline-flex rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  leftIcon={
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  }
                >
                  Pokušaj ponovo
                </Button>
              </Link>
            </div>
          )}

          <div className="mt-8 flex flex-col items-center justify-center gap-3 border-t border-border/15 pt-6 sm:flex-row">
            <Link
              href="/"
              className="w-full sm:w-auto rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <Button
                type="button"
                variant="primary"
                size="md"
                leftIcon={<Home className="h-4 w-4" aria-hidden="true" />}
                className="w-full sm:w-auto"
              >
                Nazad na početnu
              </Button>
            </Link>

            <Link
              href="/proizvodi"
              className="w-full sm:w-auto rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              <Button
                type="button"
                variant="outline"
                size="md"
                leftIcon={<Store className="h-4 w-4" aria-hidden="true" />}
                className="w-full sm:w-auto"
              >
                Istraži preparate
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
