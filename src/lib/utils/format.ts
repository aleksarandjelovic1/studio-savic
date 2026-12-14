import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPriceRSD(amount: number): string {
  const rounded = Math.round(amount);
  const formattedNumber = new Intl.NumberFormat("sr-RS", {
    maximumFractionDigits: 0,
  }).format(rounded);

  return `${formattedNumber} RSD`;
}

export function formatDateSR(
  date: string | Date,
  options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  },
): string {
  const parsedDate = typeof date === "string" ? new Date(date) : date;

  if (Number.isNaN(parsedDate.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("sr-Latn-RS", options).format(parsedDate);
}
