import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database";

const NEWSLETTER_SEGMENT_IDS = [
  "general",
  "color_care",
  "pro_products",
  "regular_visitors",
] as const;

type NewsletterSegmentId = (typeof NEWSLETTER_SEGMENT_IDS)[number];
type SubscriberStatus = Database["public"]["Enums"]["subscriber_status"];

const newsletterSubscribeSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Unesite vašu email adresu.")
    .max(254, "Email adresa je predugačka.")
    .email("Unesite ispravnu email adresu."),
  fullName: z
    .string()
    .trim()
    .max(100, "Ime i prezime je predugačko.")
    .optional()
    .nullable(),
  segments: z
    .array(z.enum(NEWSLETTER_SEGMENT_IDS))
    .min(1, "Izaberite bar jednu oblast interesovanja."),
  consentGiven: z.boolean().refine((val) => val === true, {
    message: "Potrebna je vaša saglasnost za slanje obaveštenja.",
  }),
  website: z.string().optional().nullable(),
});

const SEGMENT_ENV_KEYS: Record<NewsletterSegmentId, string> = {
  general: "BREVO_LIST_GENERAL",
  color_care: "BREVO_LIST_COLOR_CARE",
  pro_products: "BREVO_LIST_PRO_PRODUCTS",
  regular_visitors: "BREVO_LIST_REGULAR",
};

function parseBrevoListIds(segments: readonly NewsletterSegmentId[]): number[] {
  const uniqueIds = new Set<number>();

  for (const segment of segments) {
    const envKey = SEGMENT_ENV_KEYS[segment];
    const rawValue = process.env[envKey]?.trim();
    if (!rawValue) continue;

    const parsedId = Number.parseInt(rawValue, 10);
    if (Number.isInteger(parsedId) && parsedId > 0) {
      uniqueIds.add(parsedId);
    }
  }

  return Array.from(uniqueIds);
}

function splitFullName(fullName: string | null): {
  FIRSTNAME?: string;
  LASTNAME?: string;
} {
  if (!fullName) return {};
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return {};
  if (parts.length === 1) {
    return { FIRSTNAME: parts[0] };
  }
  return {
    FIRSTNAME: parts[0],
    LASTNAME: parts.slice(1).join(" "),
  };
}

function getSiteBaseUrl(): string {
  const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!rawUrl) {
    return "https://savicstudio.rs";
  }
  return rawUrl.replace(/\/+$/, "");
}

function normalizeExistingSegments(
  rawSegments: unknown,
): NewsletterSegmentId[] {
  if (!Array.isArray(rawSegments)) return [];
  const validSet = new Set<NewsletterSegmentId>();
  for (const item of rawSegments) {
    if (
      typeof item === "string" &&
      (NEWSLETTER_SEGMENT_IDS as readonly string[]).includes(item)
    ) {
      validSet.add(item as NewsletterSegmentId);
    }
  }
  return Array.from(validSet);
}

async function syncSubscriberToBrevo(params: {
  subscriberTokenId: string;
  email: string;
  fullName: string | null;
  segments: NewsletterSegmentId[];
}): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    return false;
  }

  const listIds = parseBrevoListIds(params.segments);
  const nameAttributes = splitFullName(params.fullName);
  const unsubscribeUrl = `${getSiteBaseUrl()}/newsletter/odjava?token=${encodeURIComponent(params.subscriberTokenId)}`;

  const payload: Record<string, unknown> = {
    email: params.email,
    attributes: {
      ...nameAttributes,
      SEGMENTS: params.segments.join(", "),
      UNSUBSCRIBE_URL: unsubscribeUrl,
    },
    updateEnabled: true,
    emailBlacklisted: false,
  };

  if (listIds.length > 0) {
    payload.listIds = listIds;
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/contacts", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const responseText = await response.text().catch(() => "");
      console.error("[POST /api/newsletter] Brevo API greška:", {
        status: response.status,
        body: responseText,
      });
      return false;
    }

    return true;
  } catch (brevoError) {
    console.error("[POST /api/newsletter] Brevo fetch izuzetak:", brevoError);
    return false;
  }
}

export async function POST(request: Request) {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch (jsonError) {
    console.error("[POST /api/newsletter] Neispravan JSON:", jsonError);
    return NextResponse.json(
      { data: null, error: "Neispravan format zahteva." },
      { status: 400 },
    );
  }

  const parsed = newsletterSubscribeSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        data: null,
        error: firstIssue?.message ?? "Uneseni podaci nisu ispravni.",
      },
      { status: 400 },
    );
  }

  const { email, fullName, segments, consentGiven, website } = parsed.data;

  // Anti-spam honeypot provera
  if (typeof website === "string" && website.trim().length > 0) {
    return NextResponse.json(
      {
        data: {
          subscribed: true,
          promoCode: "WELCOME10",
          dbSynced: false,
          brevoSynced: false,
          message: "Uspešno ste se prijavili na Savić Studio newsletter.",
        },
        error: null,
      },
      { status: 200 },
    );
  }

  const normalizedEmail = email.toLowerCase();
  const cleanFullName =
    fullName && fullName.trim().length > 0 ? fullName.trim() : null;
  const requestedSegments = Array.from(new Set(segments));
  const nextStatus: SubscriberStatus = "subscribed";

  try {
    const admin = createAdminClient();

    const { data: existing, error: selectError } = await admin
      .from("newsletter_subscribers")
      .select("id, email, full_name, segments, status")
      .eq("email", normalizedEmail)
      .maybeSingle();

    if (selectError) {
      throw new Error(
        `Supabase select greška: ${selectError.message} (code: ${selectError.code ?? "n/a"})`,
      );
    }

    let subscriberId: string;
    let finalSegments: NewsletterSegmentId[];
    let finalFullName: string | null;

    if (existing) {
      const prevSegments = normalizeExistingSegments(existing.segments);
      finalSegments =
        existing.status === "subscribed"
          ? Array.from(new Set([...prevSegments, ...requestedSegments]))
          : requestedSegments;

      finalFullName = cleanFullName ?? existing.full_name ?? null;

      const { data: updated, error: updateError } = await admin
        .from("newsletter_subscribers")
        .update({
          full_name: finalFullName,
          segments: finalSegments,
          consent_given: consentGiven,
          status: nextStatus,
          brevo_synced: false,
        })
        .eq("id", existing.id)
        .select("id")
        .single();

      if (updateError || !updated) {
        throw new Error(
          `Supabase update greška: ${updateError?.message ?? "nema povratnog reda"}`,
        );
      }

      subscriberId = updated.id;
    } else {
      finalSegments = requestedSegments;
      finalFullName = cleanFullName;

      const { data: inserted, error: insertError } = await admin
        .from("newsletter_subscribers")
        .insert({
          email: normalizedEmail,
          full_name: finalFullName,
          segments: finalSegments,
          consent_given: consentGiven,
          status: nextStatus,
          brevo_synced: false,
        })
        .select("id")
        .single();

      if (insertError || !inserted) {
        throw new Error(
          `Supabase insert greška: ${insertError?.message ?? "nema povratnog reda"}`,
        );
      }

      subscriberId = inserted.id;
    }

    const brevoSynced = await syncSubscriberToBrevo({
      subscriberTokenId: subscriberId,
      email: normalizedEmail,
      fullName: finalFullName,
      segments: finalSegments,
    });

    if (brevoSynced) {
      const { error: syncUpdateError } = await admin
        .from("newsletter_subscribers")
        .update({ brevo_synced: true })
        .eq("id", subscriberId);

      if (syncUpdateError) {
        console.error(
          "[POST /api/newsletter] Greška pri ažuriranju brevo_synced:",
          syncUpdateError,
        );
      }
    }

    return NextResponse.json(
      {
        data: {
          subscribed: true,
          promoCode: "WELCOME10",
          dbSynced: true,
          brevoSynced,
          message: "Uspešno ste se prijavili na Savić Studio newsletter.",
        },
        error: null,
      },
      { status: 200 },
    );
  } catch (dbError) {
    console.error("[POST /api/newsletter] Greška sa Supabase bazom:", dbError);

    const brevoSynced = await syncSubscriberToBrevo({
      subscriberTokenId: encodeURIComponent(normalizedEmail),
      email: normalizedEmail,
      fullName: cleanFullName,
      segments: requestedSegments,
    });

    return NextResponse.json(
      {
        data: {
          subscribed: true,
          promoCode: "WELCOME10",
          dbSynced: false,
          brevoSynced,
          message: "Uspešno ste se prijavili na Savić Studio newsletter.",
        },
        error: null,
      },
      { status: 200 },
    );
  }
}
