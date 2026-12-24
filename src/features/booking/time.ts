const DEFAULT_ZONE = "UTC";

function safeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-US", {
      timeZone,
    });
    return timeZone;
  } catch {
    return DEFAULT_ZONE;
  }
}

/**
 * The calendar date it is, in the given zone, at the given instant.
 * @param timeZone
 * @param instant
 * @returns
 */
export function ymdInZone(
  timeZone: string,
  instant: Date = new Date(),
): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone(timeZone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";

  return `${get("year")}-${get("month")}-${get("day")}`;
}

function parseYmd(ymd: string): Date {
  return new Date(`${ymd}T12:00:00Z`);
}

export function addDays(ymd: string, days: number): string {
  const d = parseYmd(ymd);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function weekdayOf(ymd: string): number {
  return parseYmd(ymd).getUTCDay();
}

export interface CalendarDay {
  date: string;
  weekday: number;
  day: number;
}

export interface CalendarMonth {
  key: string;
  label: string;
  offset: number;
  days: CalendarDay[];
}

/**
 * Days a customer may book: today up to and including today + windowDays,
 * which is exactly what get_available_slots accepts. Grouped by month.
 * @param today
 * @param windowDays
 * @returns
 */
export function buildCalendar(
  today: string,
  windowDays: number,
): CalendarMonth[] {
  const months: CalendarMonth[] = [];
  for (let i = 0; i <= Math.max(0, windowDays); i++) {
    const date = addDays(today, i);
    const key = date.slice(0, 7);
    let month = months[months.length - 1];
    if (!month || month.key !== key) {
      month = {
        key,
        label: new Intl.DateTimeFormat("en-GB", {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        }).format(parseYmd(date)),
        offset: (weekdayOf(date) + 6) % 7,
        days: [],
      };
      months.push(month);
    }

    month.days.push({
      date,
      weekday: weekdayOf(date),
      day: Number(date.slice(8, 10)),
    });
  }

  return months;
}

function plain(text: string): string {
  return text.replace(/[\u202f\u00a0]/g, "");
}

/**
 * "9:00 AM" in the shop zone
 * @param iso
 * @param timeZone
 */
export function formatSlotTime(iso: string, timeZone: string): string {
  return plain(
    new Intl.DateTimeFormat("en-US", {
      timeZone: safeZone(timeZone),
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(iso)),
  );
}

/**
 * "Monday 21 December 2026" for a plain calendar date.
 * @param ymd
 * @returns
 */
export function formatLongDate(ymd: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(parseYmd(ymd));
  // .replace(",", "");
}

/**
 * "Dec" for a plain calendar date.
 * @param ymd
 * @returns
 */
export function formatShortMonth(ymd: string): string {
  return Intl.DateTimeFormat("en-GB", {
    month: "short",
    timeZone: "UTC",
  }).format(parseYmd(ymd));
}

/**
 * Whole days from one calendar date to another. Negative when 'to' is earlier.
 * @param from
 * @param to
 * @returns
 */
export function daysBetween(from: string, to: string): number {
  return Math.round(
    (parseYmd(to).getTime() - parseYmd(from).getTime()) / 86_400_000,
  );
}

// export function daysBetween(from: string, to: string): number {
//   return (Date.parse(to) - Date.parse(from)) / 86_400_000;
// }

export function shortWeekDay(weekday: number): string {
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][weekday] ?? "";
}

export function addMinutes(iso: string, minute: number): string {
  return new Date(Date.parse(iso) + minute * 60_000).toISOString();
}

/**
 * "GMT+6:30", so customers know which clock the times use.
 * @param timeZone
 * @param at
 * @returns
 */
export function zoneLabel(timeZone: string, at: Date = new Date()): string {
  const part = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone(timeZone),
    timeZoneName: "short",
  })
    .formatToParts(at)
    .find((p) => p.type === "timeZoneName");

  return part?.value ?? timeZone;
}

/**
 * Millseconds the zone is ahead of UTC at the given instant.
 * @param timeZone
 * @param at
 * @returns
 */
function zoneOffsetMs(timeZone: string, at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: safeZone(timeZone),
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(at);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);

  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );

  return asUtc - Math.floor(at.getTime() / 1000) * 1000;
}

/**
 * The instant (ISO string) at which a calendar date begins in the shop's zone.
 * The offset is looked up twice so days with a daylight saving change are right.
 * @param ymd
 * @param timeZone
 * @returns
 */
export function startOfDayInZone(ymd: string, timeZone: string): string {
  const guess = Date.parse(`${ymd}T00:00:00Z`);
  const first = guess - zoneOffsetMs(timeZone, new Date(guess));
  const second = guess - zoneOffsetMs(timeZone, new Date(first));

  return new Date(second).toISOString();
}

export function formatDayHeading(ymd: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  })
    .format(parseYmd(ymd))
    .replace(",", "");
}
