"use client";

import * as React from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

interface BotpressConfiguration {
  botName?: string;
  botDescription?: string;
  composerPlaceholder?: string;
  color?: string;
  variant?: "solid" | "soft";
  themeMode?: "light" | "dark";
  fontFamily?: string;
  radius?: number;
  website?: {
    title: string;
    link: string;
  };
}

interface BotpressInitOptions {
  botId: string;
  clientId: string;
  configuration?: BotpressConfiguration;
}

interface BotpressClient {
  init: (options: BotpressInitOptions) => void;
  open?: () => void;
  close?: () => void;
  on?: (event: string, listener: () => void) => void;
}

declare global {
  interface Window {
    botpress?: BotpressClient;
  }
}

export interface BotpressWidgetProps {
  className?: string;
}

const BOTPRESS_BOT_ID = process.env.NEXT_PUBLIC_BOTPRESS_BOT_ID?.trim() ?? "";
const BOTPRESS_CLIENT_ID =
  process.env.NEXT_PUBLIC_BOTPRESS_CLIENT_ID?.trim() ?? "";
const BOTPRESS_SCRIPT_URL =
  process.env.NEXT_PUBLIC_BOTPRESS_SCRIPT_URL?.trim() ||
  "https://cdn.botpress.cloud/webchat/v2.2/inject.js";

const BOTPRESS_DOM_SELECTORS = [
  "#bp-web-widget",
  "#bp-web-widget-container",
  '[id^="bp-"]',
  ".bpFab",
  ".bpWebchat",
  ".bpModal",
  'iframe[src*="botpress"]',
].join(", ");

function getBrandColorFromTheme(): string | undefined {
  if (typeof window === "undefined") return undefined;

  const value = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue("--color-brand")
    .trim();

  return value || undefined;
}

function setBotpressElementsVisibility(visible: boolean): void {
  if (typeof document === "undefined") return;

  const elements = document.querySelectorAll<HTMLElement>(
    BOTPRESS_DOM_SELECTORS,
  );

  elements.forEach((element) => {
    if (visible) {
      element.style.removeProperty("display");
      element.removeAttribute("aria-hidden");
    } else {
      element.style.setProperty("display", "none", "important");
      element.setAttribute("aria-hidden", "true");
    }
  });
}

export function BotpressWidget({ className }: BotpressWidgetProps) {
  const pathname = usePathname();
  const initializedRef = React.useRef(false);
  const missingEnvWarnedRef = React.useRef(false);

  const isAdminRoute = Boolean(pathname && pathname.startsWith("/admin"));
  const isConfigured = Boolean(BOTPRESS_BOT_ID && BOTPRESS_CLIENT_ID);

  const initializeWebchat = React.useCallback(() => {
    if (
      typeof window === "undefined" ||
      !window.botpress ||
      initializedRef.current ||
      !isConfigured ||
      isAdminRoute
    ) {
      return;
    }

    const brandColor = getBrandColorFromTheme();

    window.botpress.init({
      botId: BOTPRESS_BOT_ID,
      clientId: BOTPRESS_CLIENT_ID,
      configuration: {
        botName: "Savić Studio Asistent",
        botDescription:
          "Virtuelni asistent frizerskog salona Savić Studio (Stari Banovci). Pitajte za usluge, cene, zakazivanje ili preparate.",
        composerPlaceholder:
          "Postavite pitanje o uslugama, cenama ili preparatima...",
        ...(brandColor ? { color: brandColor } : {}),
        variant: "solid",
        themeMode: "dark",
        radius: 1,
        website: {
          title: "savicstudio.rs",
          link: "https://savicstudio.rs",
        },
      },
    });

    initializedRef.current = true;
    setBotpressElementsVisibility(true);
  }, [isAdminRoute, isConfigured]);

  React.useEffect(() => {
    if (!isConfigured && !missingEnvWarnedRef.current) {
      missingEnvWarnedRef.current = true;
      if (process.env.NODE_ENV === "development") {
        console.info(
          "[BotpressWidget] NEXT_PUBLIC_BOTPRESS_BOT_ID i NEXT_PUBLIC_BOTPRESS_CLIENT_ID nisu podešeni — chat widget je neaktivan u lokalnom razvoju.",
        );
      }
    }
  }, [isConfigured]);

  React.useEffect(() => {
    if (!isConfigured) return;

    if (isAdminRoute) {
      window.botpress?.close?.();
      setBotpressElementsVisibility(false);
      return;
    }

    setBotpressElementsVisibility(true);

    if (window.botpress && !initializedRef.current) {
      initializeWebchat();
    }
  }, [initializeWebchat, isAdminRoute, isConfigured]);

  if (!isConfigured || isAdminRoute) {
    return null;
  }

  return (
    <div
      className={className}
      data-botpress-widget="savic-studio"
      aria-label="Virtuelni asistent salona Savić Studio"
    >
      <Script
        id="botpress-webchat-script"
        src={BOTPRESS_SCRIPT_URL}
        strategy="lazyOnload"
        onLoad={initializeWebchat}
        onError={() => {
          console.warn(
            "[BotpressWidget] Učitavanje Botpress webchat skripte nije uspelo.",
          );
        }}
      />
    </div>
  );
}
