import { addDays, ymdInZone } from "@/features/booking/time";

export interface PeriodStats {
  revenue: number;
  walkInRevenue: number;
  walksIns: number;
  bookings: number;
  completed: number;
  lost: number;
  total: number;
  newCustomers: number;
}

export interface Analytics {
  days: number;
  current: PeriodStats;
  previous: PeriodStats;
  byService: { name: string; count: number }[];
  byWeekday: { weekday: number; count: number }[];
}

function num(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

function record(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function parsePeriod(value: unknown): PeriodStats {
  const r = record(value);

  return {
    revenue: num(r.revenue),
    bookings: num(r.bookings),
    completed: num(r.completed),
    lost: num(r.lost),
    total: num(r.total),
    newCustomers: num(r.new_customers),
    walkInRevenue: num(r.walk_in_revenue),
    walksIns: num(r.walks_ins),
  };
}

export function parseAnalytics(json: unknown): Analytics {
  const r = record(json);
  if (!("current" in r)) throw new Error("invalid_analytics");

  const byWeekday = Array.from({ length: 7 }, (_, weekday) => ({
    weekday,
    count: 0,
  }));

  if (Array.isArray(r.by_weekday)) {
    for (const row of r.by_weekday) {
      const item = record(row);
      const day = num(item.weekday);
      const slot = byWeekday[day];
      if (Number.isInteger(day) && slot) slot.count = num(item.count);
    }
  }

  const byService = (Array.isArray(r.by_service) ? r.by_service : [])
    .map((row) => {
      const item = record(row);
      return {
        name: String(item.name ?? ""),
        count: num(item.count),
      };
    })
    .filter((item) => item.name !== "" && item.count > 0);

  return {
    days: Math.max(1, num(r.days)),
    current: parsePeriod(r.current),
    previous: parsePeriod(r.previous),
    byService,
    byWeekday,
  };
}

// Date range
export const RANGE_PRESETS = [7, 30, 90] as const;

export function rangeForPreset(
  days: number,
  timeZone: string,
  now: Date = new Date(),
): {
  from: string;
  to: string;
} {
  const to = ymdInZone(timeZone, now);
  return { from: addDays(to, -(Math.max(1, days) - 1)), to };
}

export type Direction = "up" | "down" | "flat" | "none";

export interface Change {
  direction: Direction;
  text: string;
}

export function percentChange(
  current: number,
  previous: number,
): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

export function describeChange(current: number, previous: number): Change {
  const change = percentChange(current, previous);
  if (change === null)
    return {
      direction: "none",
      text: "No earlier data",
    };

  const rounded = Math.round(change);
  if (rounded === 0) return { direction: "flat", text: "No change" };

  return rounded > 0
    ? { direction: "up", text: `+${rounded}%` }
    : { direction: "down", text: `-${Math.abs(rounded)}%` };
}

export function lostRate(stats: PeriodStats): number {
  return stats.total === 0 ? 0 : stats.lost / stats.total;
}

export function describeRateChange(
  current: PeriodStats,
  previous: PeriodStats,
): Change {
  if (previous.total === 0 || current.total === 0) {
    return { direction: "none", text: "No earlier data" };
  }

  const points =
    Math.round((lostRate(current) - lostRate(previous)) * 1000) / 10;
  if (points === 0) return { direction: "flat", text: "No change" };
  const shown = Number.isInteger(points)
    ? String(Math.abs(points))
    : Math.abs(points).toFixed(1);

  return points > 0
    ? { direction: "up", text: `+${shown} pts` }
    : { direction: "down", text: `-${shown} pts` };
}

export function formatPercent(share: number): string {
  return `${Math.round(share * 100)}%`;
}

// Chart series
export interface Slice {
  name: string;
  count: number;
  share: number;
  isOther: boolean;
}

export function groupServices(
  services: { name: string; count: number }[],
  keep = 2,
): Slice[] {
  const sorted = [...services]
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const total = sorted.reduce((sum, s) => sum + s.count, 0);
  if (total === 0) return [];

  const top = sorted.slice(0, keep);
  const rest = sorted.slice(keep);
  const slices: Slice[] = top.map((s) => ({
    ...s,
    share: s.count / total,
    isOther: false,
  }));

  if (rest.length > 0) {
    const count = rest.reduce((sum, s) => sum + s.count, 0);
    slices.push({
      name:
        rest.length === 1
          ? (rest[0]?.name ?? "Other services")
          : "Other services",
      count,
      share: count / total,
      isOther: true,
    });
  }

  return slices;
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export interface WeekdayBar {
  weekday: number;
  name: string;
  short: string;
  count: number;
}

export function weekdayBars(byWeekday: Analytics["byWeekday"]): WeekdayBar[] {
  return [1, 2, 3, 4, 5, 6, 0].map((weekday) => {
    const name = DAY_NAMES[weekday] ?? "";
    return {
      weekday,
      name,
      short: name.slice(0, 3),
      count: byWeekday.find((d) => d.weekday === weekday)?.count ?? 0,
    };
  });
}

export function busiestWeekday(bars: WeekdayBar[]): WeekdayBar | null {
  let best: WeekdayBar | null = null;
  for (const bar of bars) {
    if (bar.count > 0 && (best === null || bar.count > best.count)) best = bar;
  }

  return best;
}
