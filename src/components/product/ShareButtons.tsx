"use client";

import * as React from "react";
import { Check, Link2, MessageCircle, Send, Share2 } from "lucide-react";
import { useToast } from "@/components/ui";
import { cn } from "@/lib/utils/format";

export interface ShareButtonsProps {
  productName: string;
  productSlug: string;
  shareUrl?: string;
  className?: string;
}

export function ShareButtons({
  productName,
  productSlug,
  shareUrl,
  className,
}: ShareButtonsProps) {
  const { toast } = useToast();
  const [copied, setCopied] = React.useState(false);
  const [resolvedUrl, setResolvedUrl] = React.useState<string>(() => {
    if (shareUrl && shareUrl.trim().length > 0) {
      return shareUrl.trim();
    }
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "";
    return `${baseUrl}/proizvodi/${productSlug}`;
  });

  React.useEffect(() => {
    if (shareUrl && shareUrl.trim().length > 0) {
      setResolvedUrl(shareUrl.trim());
      return;
    }

    if (typeof window !== "undefined") {
      setResolvedUrl(`${window.location.origin}/proizvodi/${productSlug}`);
    }
  }, [productSlug, shareUrl]);

  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => {
      setCopied(false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const shareMessage = `Pogledaj preparat „${productName}“ u webshop-u Savić Studio: ${resolvedUrl}`;
  const encodedMessage = encodeURIComponent(shareMessage);
  const encodedUrl = encodeURIComponent(resolvedUrl);

  const viberHref = `viber://forward?text=${encodedMessage}`;
  const whatsappHref = `https://wa.me/?text=${encodedMessage}`;
  const facebookHref = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;

  const copyFallback = (text: string) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
  };

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(resolvedUrl);
      } else {
        copyFallback(resolvedUrl);
      }

      setCopied(true);
      toast({
        title: "Link je kopiran",
        description: "Link ka proizvodu je sačuvan u privremenu memoriju.",
        variant: "success",
      });
    } catch {
      try {
        copyFallback(resolvedUrl);
        setCopied(true);
        toast({
          title: "Link je kopiran",
          description: "Link ka proizvodu je sačuvan u privremenu memoriju.",
          variant: "success",
        });
      } catch {
        toast({
          title: "Kopiranje nije uspelo",
          description: "Ručno kopirajte adresu stranice iz pregledača.",
          variant: "danger",
        });
      }
    }
  };

  const itemBaseClass =
    "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-border/20 bg-surface-2 px-3 text-xs font-medium text-foreground/85 transition-colors hover:border-border/40 hover:bg-surface-3 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span className="mr-1 text-xs font-medium text-foreground/70">
        Podeli proizvod:
      </span>

      <button
        type="button"
        onClick={handleCopyLink}
        aria-label="Kopiraj link ka proizvodu"
        className={cn(
          itemBaseClass,
          copied && "border-success/50 bg-success/10 text-foreground",
        )}
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
            <span>Link kopiran</span>
          </>
        ) : (
          <>
            <Link2
              className="h-3.5 w-3.5 text-foreground/75"
              aria-hidden="true"
            />
            <span>Kopiraj link</span>
          </>
        )}
      </button>

      <a
        href={viberHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Podeli proizvod putem Viber aplikacije"
        className={itemBaseClass}
      >
        <Send className="h-3.5 w-3.5 text-foreground/75" aria-hidden="true" />
        <span>Viber</span>
      </a>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Podeli proizvod putem WhatsApp aplikacije"
        className={itemBaseClass}
      >
        <MessageCircle
          className="h-3.5 w-3.5 text-foreground/75"
          aria-hidden="true"
        />
        <span>WhatsApp</span>
      </a>

      <a
        href={facebookHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Podeli proizvod na Facebook-u"
        className={itemBaseClass}
      >
        <Share2 className="h-3.5 w-3.5 text-foreground/75" aria-hidden="true" />
        <span>Facebook</span>
      </a>
    </div>
  );
}
