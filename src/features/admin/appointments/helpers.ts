import { addDays, startOfDayInZone, ymdInZone } from "@/features/booking/time";
import type { AdminAppointment } from "./types";
import type { AppointmentStatus } from "@/features/appointment/types";
import { errorText } from "../shared";

export type Span = 1 | 7;

/**
 * The half-open range [from, to] covering `span` shop-local days from `date`.
 * @param date
 * @param span
 * @param timeZone
 * @returns
 */
export function rangeFor(
  date: string,
  span: Span,
  timeZone: string,
): { from: string; to: string } {
  return {
    from: startOfDayInZone(date, timeZone),
    to: startOfDayInZone(addDays(date, span), timeZone),
  };
}

export interface DaySummary {
  total: number;
  active: number;
  confirmed: number;
  completed: number;
  missed: number;
  cancelled: number;

  /**
   * Money from confirmed and completed bookings, in minor units
   */
  expectedMinor: number;
}

export function summarize(list: AdminAppointment[]): DaySummary {
  const summary: DaySummary = {
    total: list.length,
    active: 0,
    confirmed: 0,
    completed: 0,
    missed: 0,
    cancelled: 0,
    expectedMinor: 0,
  };

  for (const a of list) {
    if (a.status === "cancelled") summary.cancelled += 1;
    else {
      summary.active += 1;
      if (a.status === "confirmed") summary.confirmed += 1;
      if (a.status === "completed") summary.completed += 1;
      if (a.status === "no_show") summary.missed += 1;
    }

    if (a.status === "confirmed" || a.status === "completed")
      summary.expectedMinor += a.priceMinor;
  }

  return summary;
}

export interface DayGroup {
  date: string;
  items: AdminAppointment[];
}

export function groupByDay(
  list: AdminAppointment[],
  timeZone: string,
): DayGroup[] {
  const groups: DayGroup[] = [];

  for (const item of list) {
    const date = ymdInZone(timeZone, new Date(item.startsAt));
    const last = groups[groups.length - 1];
    if (last && last.date === date) last.items.push(item);
    else
      groups.push({
        date,
        items: [item],
      });
  }

  return groups;
}

export type StatusFilter = "all" | AppointmentStatus;

export function filterAppointments(
  list: AdminAppointment[],
  barberId: string,
  status: StatusFilter,
): AdminAppointment[] {
  return list.filter(
    (a) =>
      (barberId === "all" || a.barberId === barberId) &&
      (status === "all" || a.status === status),
  );
}

export interface StatusActions {
  status: AppointmentStatus;
  label: string;
  /**
   * Needs a second click, because it tells the customer's slot to open up.
   */
  confirm: boolean;
}

/**
 * What the admin may do next. Mirrors the rules in admin_set_appointment_status().
 * @param a
 * @param now
 * @returns
 */
export function availableActions(
  a: AdminAppointment,
  now: number = Date.now(),
): StatusActions[] {
  const started = Date.parse(a.startsAt) <= now;

  switch (a.status) {
    case "confirmed":
      return [
        ...(started
          ? [
              {
                status: "completed" as const,
                label: "Mark completed",
                confirm: false,
              },
            ]
          : []),
        { status: "cancelled", label: "Cancel booking", confirm: true },
      ];

    case "completed":
      return [
        { status: "no_show", label: "Change to no-show", confirm: false },
        { status: "confirmed", label: "Reopen", confirm: false },
      ];

    case "no_show":
      return [
        { status: "completed", label: "Change to completed", confirm: false },
        { status: "confirmed", label: "Reopen", confirm: false },
      ];
    case "cancelled":
      return [];
  }
}

/**
 * The badge text. A confirmed visit that already ended still needs an outcome.
 * @param a
 * @param now
 * @returns
 */
export function adminStatusLabel(
  a: AdminAppointment,
  now: number = Date.now(),
): { label: string; attention: boolean } {
  switch (a.status) {
    case "cancelled":
      return { label: "Cancelled", attention: false };
    case "completed":
      return { label: "Completed", attention: false };
    case "no_show":
      return { label: "No-show", attention: false };

    case "confirmed":
      return Date.parse(a.endsAt) <= now
        ? { label: "Need outcome", attention: true }
        : Date.parse(a.startsAt) <= now
          ? { label: "In progress", attention: false }
          : { label: "Confirmed", attention: false };
  }
}

export function statusErrorMessage(error: unknown): string {
  const text = errorText(error);
  if (text.includes("too_early"))
    return "That booking has not started yet, so it cannot be completed.";
  if (text.includes("invalid_transition"))
    return "That change is not allowed for this booking";
  if (text.includes("slot_unavailable"))
    return "That time has been booked by someone else, so it cannot be reopend.";
  if (text.includes("not_authorized"))
    return "You do not have permission to do that.";
  if (text.includes("not_found"))
    return "That booking no longer exists. Refresh the list.";
  return "We could not update the booking. Please try again.";
}
