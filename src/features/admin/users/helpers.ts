import type { AppointmentStatus } from "@/features/appointment/types";
import { formatSlotTime } from "@/features/booking/time";

export const PAGE_SIZE = 25;

export type RoleFilter = "all" | "admin" | "customer";

export const STAT_LABEL: Record<AppointmentStatus, string> = {
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No-show",
};

export function displayName(fullName: string): string {
  return fullName.trim() === "" ? "No name given" : fullName.trim();
}

export function formatDate(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(new Date(iso));
}

export function formatDateTime(iso: string, timeZone: string): string {
  const day = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  })
    .format(new Date(iso))
    .replace(",", "");
  return `${day}, ${formatSlotTime(iso, timeZone)}`;
}

export function formatLastSeen(iso: string | null, timeZone: string): string {
  return iso ? formatDate(iso, timeZone) : "Never";
}

export function telHref(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return /\d/.test(cleaned) ? `tel:${cleaned}` : null;
}

export interface PageInfo {
  first: number;
  last: number;
  pages: number;
}

export function pageInfo(
  page: number,
  total: number,
  shown: number,
  pageSize = PAGE_SIZE,
): PageInfo {
  if (total <= 0 || shown <= 0)
    return {
      first: 0,
      last: 0,
      pages: Math.max(1, Math.ceil(total / pageSize)),
    };

  const first = page * pageSize + 1;
  return {
    first,
    last: first + shown - 1,
    pages: Math.max(1, Math.ceil(total / pageSize)),
  };
}
