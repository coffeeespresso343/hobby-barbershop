import { minorUnitDigit, toMinorUnits } from "@/lib/format";
import z from "zod";

const sortOrder = z
  .string()
  .trim()
  .regex(/^-?\d{1,6}$/, "Enter number, e.g. 5");

export function makeServiceSchema(currency: string) {
  const digits = minorUnitDigit(currency) ?? 2;
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, "Enter service name.")
      .max(80, "Use 80 characters or fewer."),
    description: z.string().trim().max(300, "Use 300 characters or fewer."),
    price: z
      .string()
      .trim()
      .min(1, "Enter a price.")
      .regex(/^\d+(\.\d_)?$/, "Enter a number.")
      .refine(
        (value) => (value.split(".")[1]?.length ?? 0) <= digits,
        digits === 0
          ? `${currency} has no decimals. Enter a whole number.`
          : `Use at most ${digits}`,
      )
      .refine(
        (value) => toMinorUnits(Number(value), currency) <= 1_000_000_000,
        "That price too high.",
      ),
    duration: z
      .string()
      .trim()
      .regex(/^\d+$/, "Enter a number, (e.g. 45)")
      .refine(
        (value) => Number(value) >= 5 && Number(value) <= 480,
        "Use between 5 and 480 minutes.",
      ),
    sortOrder,
    isActive: z.boolean(),
  });
}

export type ServiceValues = z.infer<ReturnType<typeof makeServiceSchema>>;

export function toServicePayload(values: ServiceValues, currency: string) {
  return {
    name: values.name.trim(),
    description: values.description.trim(),
    price: toMinorUnits(Number(values.price), currency),
    duration_minutes: Number(values.duration),
    sort_order: Number(values.sortOrder),
    is_active: values.isActive,
  };
}

export const barberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter barber name.")
    .max(80, "Use 80 characters or fewer."),
  bio: z.string().trim().max(500, "Use 500 characters or fewer."),
  sortOrder,
  isActive: z.boolean(),
});

export type BarberValues = z.infer<typeof barberSchema>;
export function toBarberPayload(values: BarberValues) {
  return {
    name: values.name.trim(),
    bio: values.bio.trim(),
    sort_order: Number(values.sortOrder),
    is_active: values.isActive,
  };
}
