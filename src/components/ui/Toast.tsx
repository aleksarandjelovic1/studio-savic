"use client";

import * as React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils/format";

export type ToastVariant = "success" | "danger" | "info";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastContextValue {
  toast: (message: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext);
  if (!context) {
    throw new Error(
      "useToast mora biti korišćen unutar ToastProvider komponente.",
    );
  }
  return context;
}

export interface ToastItemProps extends ToastMessage {
  onDismiss: (id: string) => void;
}

export function ToastItem({
  id,
  title,
  description,
  variant = "info",
  onDismiss,
}: ToastItemProps) {
  const variantStyles: Record<ToastVariant, string> = {
    success: "border-success bg-surface",
    danger: "border-danger bg-surface",
    info: "border-border/25 bg-surface",
  };

  const iconMap: Record<ToastVariant, React.ReactNode> = {
    success: (
      <CheckCircle2
        className="h-5 w-5 text-success shrink-0 mt-0.5"
        aria-hidden="true"
      />
    ),
    danger: (
      <AlertCircle
        className="h-5 w-5 text-danger shrink-0 mt-0.5"
        aria-hidden="true"
      />
    ),
    info: (
      <Info className="h-5 w-5 text-star shrink-0 mt-0.5" aria-hidden="true" />
    ),
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-[4px] border p-4 text-foreground shadow-xl",
        variantStyles[variant],
      )}
    >
      {iconMap[variant]}

      <div className="flex-1 flex flex-col gap-0.5">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description && (
          <p className="text-xs text-foreground/70 leading-relaxed">
            {description}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label="Zatvori obaveštenje"
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] text-foreground/60 transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-2 focus-visible:outline-brand cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);

  const dismissToast = React.useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = React.useCallback(
    ({
      title,
      description,
      variant = "info",
      duration = 4000,
    }: Omit<ToastMessage, "id">) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      setToasts((prev) => [
        ...prev,
        { id, title, description, variant, duration },
      ]);

      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }
    },
    [dismissToast],
  );

  return (
    <ToastContext.Provider value={{ toast, dismissToast }}>
      {children}

      <div
        aria-label="Obaveštenja"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
      >
        {toasts.map((item) => (
          <ToastItem key={item.id} {...item} onDismiss={dismissToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
