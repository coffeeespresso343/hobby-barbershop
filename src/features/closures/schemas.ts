import { z } from "zod";
import { daysBetween } from "@/features/booking/time";

const YMD = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string): boolean {
  if (!YMD.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

/**
 * Days off form. Dates stay as the "YYYY-MM-DD" text of a date input, so no
 * time zone can shift them. `today` is today's date in the SHOP's time zone.
 */
export function makeClosureSchema(today: string) {
  return z
    .object({
      /** Empty means the whole shop. Otherwise a barber id. */
      barberId: z.union([z.literal("whole-shop"), z.string().uuid()]),
      startsOn: z.string(),
      /** Empty means a single day. */
      endsOn: z.string(),
      reason: z.string().trim().max(100, "Use 100 characters or fewer."),
    })
    .superRefine((values, ctx) => {
      if (!isRealDate(values.startsOn)) {
        ctx.addIssue({
          code: "custom",
          path: ["startsOn"],
          message: "Choose the first day.",
        });
        return;
      }
      if (values.startsOn < today) {
        ctx.addIssue({
          code: "custom",
          path: ["startsOn"],
          message: "That day has already passed.",
        });
      }
      if (values.endsOn === "") return;
      if (!isRealDate(values.endsOn)) {
        ctx.addIssue({
          code: "custom",
          path: ["endsOn"],
          message: "Choose a real date, or leave it empty.",
        });
        return;
      }
      if (values.endsOn < values.startsOn) {
        ctx.addIssue({
          code: "custom",
          path: ["endsOn"],
          message: "The last day cannot be before the first day.",
        });
      } else if (daysBetween(values.startsOn, values.endsOn) > 365) {
        ctx.addIssue({
          code: "custom",
          path: ["endsOn"],
          message: "Use a range of up to one year.",
        });
      }
    });
}

export type ClosureValues = z.infer<ReturnType<typeof makeClosureSchema>>;

export function toClosurePayload(values: ClosureValues) {
  return {
    p_starts_on: values.startsOn,
    p_ends_on: values.endsOn || values.startsOn,
    p_barber_id: values.barberId === "whole-shop" ? null : values.barberId,
    p_reason: values.reason.trim(),
  };
}

/** What to tell the admin after saving, depending on bookings that fall inside. */
export function closureSavedMessage(affected: number): string {
  if (affected <= 0) return "Days off added.";
  const bookings =
    affected === 1
      ? "1 confirmed booking falls"
      : `${affected} confirmed bookings fall`;
  return `Days off added. ${bookings} inside these days. Cancel or move them under Appointments.`;
}
