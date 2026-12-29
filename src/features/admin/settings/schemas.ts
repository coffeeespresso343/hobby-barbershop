import { isValidCurrency } from "@/lib/format";
import z from "zod";

export const SLOT_INTERVALS = [
  15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80,
] as const;

export function isValidTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return value.trim().length > 0;
  } catch {
    return false;
  }
}

const optionalUrl = z
  .string()
  .trim()
  .max(300, "Use 300 characters or fewer.")
  .refine((value) => {
    if (!value) return true;

    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }, "Enter a full web address starting with https://");

const wholeNumber = (min: number, max: number, unit: string) =>
  z
    .string()
    .trim()
    .regex(/^\d+$/, "Enter whole number.")
    .refine(
      (v) => Number(v) >= min && Number(v) <= max,
      `Use ${min} to ${max} ${unit}`,
    );

export const settingsSchema = z.object({
  shopName: z
    .string()
    .trim()
    .min(1, "Enter the shop name.")
    .max(100, "Use 100 characters or fewer."),

  city: z.string().trim().max(100, "Use 100 characters or fewer."),

  addressLine1: z.string().trim().max(150, "Use 150 characters or fewer."),

  addressLine2: z.string().trim().max(150, "Use 150 characters or fewer."),

  phone: z.string().trim().max(30, "Use 30 characters or fewer."),

  email: z
    .string()
    .trim()
    .max(150, "Use 150 characters or fewer.")
    .refine(
      (value) => value === "" || z.email().safeParse(value).success,
      "Enter a valid email address.",
    ),

  tiktokUrl: optionalUrl,
  facebookUrl: optionalUrl,
  telegramUrl: optionalUrl,

  timezone: z
    .string()
    .trim()
    .min(1, "Choose a time zone.")
    .refine(isValidTimeZone, "Enter a valid time zone."),

  currency: z
    .string()
    .trim()
    .toUpperCase()
    .length(3, "Currency must contain exactly three letters.")
    .regex(/^[A-Z]{3}$/, "Enter a valid currency code.")
    .refine(isValidCurrency, "Unsupported currency code."),

  slotInterval: z
    .string()
    .refine(
      (v) => (SLOT_INTERVALS as readonly number[]).includes(Number(v)),
      "Choose an interval.",
    ),

  leadMinutes: wholeNumber(0, 10_080, "minutes"),

  windowDays: wholeNumber(1, 365, "days"),

  cancelCutoffMinutes: wholeNumber(0, 10_080, "minutes"),
});

export type SettingsInput = z.input<typeof settingsSchema>;
export type SettingsValues = z.output<typeof settingsSchema>;

export function toSettingsPayload(v: SettingsValues) {
  return {
    shop_name: v.shopName,
    city: v.city,
    address_line1: v.addressLine1,
    address_line2: v.addressLine2,
    phone: v.phone,
    email: v.email,
    tiktok_url: v.tiktokUrl,
    facebook_url: v.facebookUrl,
    telegram_url: v.telegramUrl,
    timezone: v.timezone,
    currency: v.currency,
    slot_interval_minutes: Number(v.slotInterval),
    booking_lead_minutes: Number(v.leadMinutes),
    booking_window_days: Number(v.windowDays),
    cancel_cutoff_minutes: Number(v.cancelCutoffMinutes),
  };
}
