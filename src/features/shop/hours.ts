import type { BusinessHour } from "@/types/content";

export interface HoursLine {
  days: string;
  hours: string;
}

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const; // Monday first
const LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function formatTime(value: string): string {
  const [h, m] = value.split(":");
  const hour = Number(h);
  const minute = Number(m);
  if (!Number.isInteger(hour) || !Number.isInteger(minute)) return value;
  const suffix = hour >= 12 ? "PM" : "AM";
  const twelve = hour % 12 === 0 ? 12 : hour % 12;
  return `${twelve}:${String(minute).padStart(2, "0")} ${suffix}`;
}

function dayName(weekday: number, names: string[]): string {
  return names[weekday] ?? "";
}

/**
 * Merge consecutive days with identical hours: "Monday to Saturday"
 * @param hours
 * @returns
 */
export function groupBusinessHours(hours: BusinessHour[]): HoursLine[] {
  const byDay = new Map(hours.map((h) => [h.weekday, h]));
  const groups: {
    start: number;
    end: number;
    key: string;
    text: string;
  }[] = [];

  WEEK_ORDER.forEach((weekday, index) => {
    const entry = byDay.get(weekday);
    if (!entry) return;
    const text = entry.isClosed
      ? "Closed"
      : `${formatTime(entry.opensAt)} to ${formatTime(entry.closesAt)}`;

    const last = groups[groups.length - 1];
    if (last && last.text == text && last.end === index - 1) last.end = index;
    else
      groups.push({
        start: index,
        end: index,
        key: text,
        text,
      });
  });

  return groups.map((g) => {
    const first = dayName(WEEK_ORDER[g.start] ?? 0, LONG);
    const lastDay = dayName(WEEK_ORDER[g.end] ?? 0, LONG);
    return {
      days: g.start === g.end ? first : `${first} to ${lastDay}`,
      hours: g.text,
    };
  });
}

/**
 * "Open Mon to Sat", "Open daily", "Open 3 days a week"
 * @param hours
 * @returns
 */
export function summarizeOpenDays(hours: BusinessHour[]): string {
  const byDay = new Map(hours.map((h) => [h.weekday, h]));
  const openIndexes: number[] = [];
  WEEK_ORDER.forEach((weekday, index) => {
    if (byDay.get(weekday)?.isClosed === false) return openIndexes.push(index);
  });

  if (openIndexes.length === 0) return "";
  if (openIndexes.length === 7) return "Open daily";

  const first = openIndexes[0] ?? 0;
  const last = openIndexes[openIndexes.length - 1] ?? 0;
  if (last - first !== openIndexes.length - 1)
    return `Open ${openIndexes.length} days a week`;

  const firstName = dayName(WEEK_ORDER[first] ?? 0, SHORT);
  if (first === last) return `Open ${firstName} only`;
  return `Open ${firstName} to ${dayName(WEEK_ORDER[last] ?? 0, SHORT)}`;
}
