"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/format";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  side?: "left" | "right";
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export function Drawer({
  open,
  onClose,
  side = "right",
  title,
  description,
  children,
  className,
}: DrawerProps) {
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex"
      role="dialog"
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
    >
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={cn(
          "relative z-10 flex h-full w-full max-w-sm flex-col bg-surface text-foreground shadow-2xl",
          side === "right"
            ? "ml-auto border-l border-border/20"
            : "mr-auto border-r border-border/20",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border/15 p-5">
          <div className="flex flex-col gap-1">
            {title && (
              <h2
                id={titleId}
                className="font-display text-lg font-medium text-foreground"
              >
                {title}
              </h2>
            )}
            {description && (
              <p className="text-xs text-foreground/65">{description}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Zatvori"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] text-foreground/70 transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </aside>
    </div>
  );
}
