const CODES = [
  "not_authenticated",
  "service_unavailable",
  "slot_unavailable",
  "booking_limit_reached",
  "customer_overlap",
] as const;

export type BookingErrorCode = (typeof CODES)[number] | "unknown";

function messageOf(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "";
}

export function bookingErrorCode(error: unknown): BookingErrorCode {
  const message = messageOf(error);
  return CODES.find((code) => message.includes(code)) ?? "unknown";
}

const MESSAGES: Record<BookingErrorCode, string> = {
  slot_unavailable: "That time was just taken. Please choose another.",
  customer_overlap: "You already have a booking at that time.",
  booking_limit_reached:
    "You have reached the limit of upcoming bookings. Cancel one to book another.",
  service_unavailable:
    "That service is not longer unavailable. Please choose another.",
  not_authenticated: "Please log in again to book.",
  unknown: "We could not complete your booking. Please try again.",
};

export function bookingErrorMessage(code: BookingErrorCode): string {
  return MESSAGES[code];
}
