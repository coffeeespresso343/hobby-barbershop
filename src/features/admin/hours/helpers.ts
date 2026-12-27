export interface HoursRow {
  weekday: number;
  isClosed: boolean;
  opensAt: string;
  closesAt: string;
}

/**
 * Monday first
 */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * A message per weekday that has a problem. Closed days are never checked.
 * @param rows
 * @returns
 */
export function validateHours(rows: HoursRow[]): Record<number, string> {
  const errors: Record<number, string> = {};
  for (const row of rows) {
    if (row.isClosed) continue;
    if (!TIME.test(row.opensAt) || !TIME.test(row.closesAt))
      errors[row.weekday] = "Enter both times.";
    else if (row.opensAt >= row.closesAt)
      errors[row.weekday] = "Closing time must be after opening time.";
  }
  return errors;
}

/**
 * Copies one day's settings onto every other day that is open.
 * @param rows
 * @param sourceWeekday
 * @returns
 */
export function applyToOpenDays(
  rows: HoursRow[],
  sourceWeekday: number,
): HoursRow[] {
  const source = rows.find((r) => r.weekday === sourceWeekday);
  if (!source || source.isClosed) return rows;
  return rows.map((r) =>
    r.isClosed
      ? r
      : { ...r, opensAt: source.opensAt, closesAt: source.closesAt },
  );
}
