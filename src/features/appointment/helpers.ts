import { daysBetween, ymdInZone } from "../booking/time";
import type { Appointment } from "./types";

export interface SplitAppointments {
  upcoming: Appointment[];
  history: Appointment[];
}

export function splitAppointments(
  list: Appointment[],
  now: number = Date.now(),
): SplitAppointments {
  const upcoming: Appointment[] = [];
  const history: Appointment[] = [];

  for (const appointment of list) {
    if (
      appointment.status === "confirmed" &&
      Date.parse(appointment.endsAt) > now
    ) {
      upcoming.push(appointment);
    } else {
      history.push(appointment);
    }
  }

  upcoming.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  history.sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));

  return { upcoming, history };
}

export type StatusTone = "active" | "done" | "muted";

/**
 * The word shown on a card. A confirmed visit that already ended reads "Completed"
 * @param appointment
 * @param now
 * @returns
 */
export function displayStatus(
  appointment: Appointment,
  now: number = Date.now(),
): { label: string; tone: StatusTone } {
  switch (appointment.status) {
    case "cancelled":
      return { label: "Cancelled", tone: "muted" };
    case "no_show":
      return { label: "Missed", tone: "muted" };
    case "completed":
      return { label: "Completed", tone: "done" };
    case "confirmed": {
      if (Date.parse(appointment.endsAt) <= now)
        return { label: "Completed", tone: "done" };
      if (Date.parse(appointment.startsAt) <= now)
        return { label: "In progress", tone: "active" };
      return { label: "Confirmed", tone: "active" };
    }
  }
}

/**
 * "Today", "Tomorrow", "In 5 days". Empty for dates in the past.
 * @param startsAt
 * @param timeZone
 * @param now
 */
export function relativeDayLabel(
  startsAt: string,
  timeZone: string,
  now: Date = new Date(),
): string {
  const days = daysBetween(
    ymdInZone(timeZone, now),
    ymdInZone(timeZone, new Date(startsAt)),
  );

  if (days < 0) return "";
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  return `In ${days} days`;
}

/**
 * "1 hour 30 minutes = 90"
 * @param minutes
 * @returns
 */
export function formatLeadTime(minutes: number): string {
  if (minutes < 0) return "the start";
  const plural = (n: number, unit: string) =>
    `${n} ${unit}${n === 1 ? "" : "s"}`;

  if (minutes % 1440 === 0) return plural(minutes / 1440, "day");
  if (minutes < 60) return plural(minutes, "minute");

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  return rest === 0
    ? plural(hours, "hour")
    : `${plural(hours, "hour")} ${plural(rest, "minutes")}`;
}

export function cancelErrorMessage(error: unknown): string {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message: unknown }).message)
        : "";

  if (message.includes("cannot_cancel")) {
    return "The booking can no longer be cancelled online. Please call the shop.";
  }

  if (message.includes("not_authenticated"))
    return "Please log in again to cancel.";
  return "We could not cancel your booking. Please try again.";
}

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  return typeof error === "object" && error !== null && "message" in error
    ? String((error as { message: unknown }).message)
    : "";
}

export function rescheduleErrorMessage(error: unknown): string {
  const message = messageOf(error);
  if (message.includes("slot_unavailable"))
    return "That time was just taken. Please choose another.";
  if (message.includes("customer_overlap"))
    return "You already have a booking at that time.";
  if (message.includes("same_time"))
    return "Choose a different time from the one you already have.";
  if (message.includes("cannot_reschedule")) {
    return "This booking can no longer be changed online. Please call the shop.";
  }
  if (message.includes("not_authenticated"))
    return "Please log in again to change your booking.";
  return "We could not change your booking. Please try again.";
}
