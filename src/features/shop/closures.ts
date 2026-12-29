import { daysBetween, formatDayHeading } from "../booking/time";

/** "Thu 25 Dec" for one day, "Thu 25 Dec to Sat 27 Dec" for several. */
export function formatClosureRange(startsOn: string, endsOn: string): string {
  return startsOn === endsOn
    ? formatDayHeading(startsOn)
    : `${formatDayHeading(startsOn)} to ${formatDayHeading(endsOn)}`;
}

/** Calendar days covered, both ends included. */
export function closureDayCount(startsOn: string, endsOn: string): number {
  return daysBetween(startsOn, endsOn) + 1;
}
