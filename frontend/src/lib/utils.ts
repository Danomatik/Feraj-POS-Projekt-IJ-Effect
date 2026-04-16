import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(cents: number): string {
  const euros = cents / 100;
  return euros.toLocaleString("de-AT", {
    style: "currency",
    currency: "EUR",
  });
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} Min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) return `${hours} Std`;
  return `${hours} Std ${mins} Min`;
}
