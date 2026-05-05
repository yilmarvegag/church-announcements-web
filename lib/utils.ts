import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

const LOCALE = "es-CO"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString(LOCALE, {
    day: "2-digit", month: "short", year: "numeric"
  })
}

export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString(LOCALE, {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit"
  })
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return "??"
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function toUTC(localDatetimeStr: string): string {
  if (!localDatetimeStr) return "";
    const date = new Date(localDatetimeStr);
    return date.toISOString();
}