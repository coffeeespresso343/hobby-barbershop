import { addDays } from "@/features/booking/time";
import { minorUnitDigit, toMinorUnits } from "@/lib/format";
import z from "zod";

const YMD = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string): boolean {
  if (!YMD.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export const WALK_IN_MAX_DAYS_BACK = 365;

export function makeWalkInSchema(today: string, currency: string) {
  const digits = minorUnitDigit(currency) ?? 2;
  const oldest = addDays(today, -WALK_IN_MAX_DAYS_BACK);
  return z.object({
    earnedOn: z
      .string()
      .refine(isRealDate, "Choose the day.")
      .refine(
        (value) => !isRealDate(value) || value <= today,
        "Walk-in income cannot be the future.",
      )
      .refine(
        (value) => !isRealDate(value) || value >= oldest,
        "Use a day fromt the last year.",
      ),

    amount: z
      .string()
      .trim()
      .min(1, "Enter the amount")
      .regex(/^\d+(\.\d+)?$/, "Enter a number, for example 10000.")
      .refine(
        (value) => (value.split(".")[1]?.length ?? 0) <= digits,
        digits === 0
          ? `${currency} has no decimals. Enter a whole number.`
          : `Use at most ${digits} decimals.`,
      )
      .refine(
        (value) => toMinorUnits(Number(value), currency) >= 1,
        "Enter amount above zero.",
      )
      .refine(
        (value) => toMinorUnits(Number(value), currency) <= 1_000_000_000,
        "That amount is too high.",
      ),

    barbarId: z.string(),
    note: z.string().trim().max(100, "Use 100 characters or fewer."),
  });
}

export type WalkInValues = z.infer<ReturnType<typeof makeWalkInSchema>>;

export function toWalkInPayload(values: WalkInValues, currency: string) {
  return {
    p_earned_on: values.earnedOn,
    p_amount: toMinorUnits(Number(values.amount), currency),
    p_barber_id: values.barbarId,
    p_note: values.note.trim(),
  };
}

export function walkInErrorMessage(text: string): string | null {
  if (/invalid_date/.test(text))
    return "Choose a day from the last year, not in the future.";
  if (/invalid_amount/.test(text)) return "Enter an amount above zero.";
  if (/not_found/.test(text))
    return "That barber no longer exists. Choose another, or leave it empty.";
  return null;
}
