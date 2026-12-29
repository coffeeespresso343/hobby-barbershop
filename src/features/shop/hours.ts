import type { BusinessHour } from "@/types/content";
import { weekdayOf, ymdInZone } from "../booking/time";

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

export interface OpenStatus {
  open: boolean;
  label: string;
}

function minutesInZone(timeZone: string, at: Date): number {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(at);
  } catch {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      hourCycle: "h23",
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(at);
  }
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

function toMinutes(value: string): number {
  const [h, m] = value.split(":");
  return Number(h) * 60 + Number(m);
}

export function openStatus(
  hours: BusinessHour[],
  timeZone: string,
  now: Date = new Date(),
): OpenStatus | null {
  const byDay = new Map(hours.map((h) => [h.weekday, h]));
  if (![...byDay.values()].some((h) => !h.isClosed)) return null;

  const today = weekdayOf(ymdInZone(timeZone, now));
  const minutes = minutesInZone(timeZone, now);
  const todays = byDay.get(today);

  if (todays && !todays.isClosed && todays.opensAt && todays.closesAt) {
    const opens = toMinutes(todays.opensAt);
    const closes = toMinutes(todays.closesAt);
    if (minutes >= opens && minutes < closes) {
      return {
        open: true,
        label: `Open now, until ${formatTime(todays.closesAt)}`,
      };
    }
    if (minutes < opens) {
      return {
        open: false,
        label: `Closed now, opens today at ${formatTime(todays.opensAt)}`,
      };
    }
  }

  for (let step = 1; step <= 7; step += 1) {
    const weekday = (today + step) % 7;
    const next = byDay.get(weekday);
    if (next && !next.isClosed) {
      const when = step === 1 ? "tomorrow" : dayName(weekday, LONG);
      return {
        open: false,
        label: `Closed now, opens ${when} at ${formatTime(next.opensAt)}`,
      };
    }
  }

  return null;
}
