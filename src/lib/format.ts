export const DEFAULT_CURRENCY = "MMK";
export type AppLocale = "en" | "my";

export interface FormatCurrencyOptions {
  currency?: string;
  locale?: AppLocale;
}

const INIT_LOCALE: Record<AppLocale, string> = { en: "en-US", my: "my-MM" };
const KYAT_SYMBOL: Record<AppLocale, string> = { en: "Ks", my: "ကျပ်" };
const digitsCache = new Map<string, number>();

export function isValidCurrency(currency: string): boolean {
  return minorUnitDigit(currency) !== null;
}

export function minorUnitDigitx(currency: string): number | null {
  const code = currency.toUpperCase();
  const cached = digitsCache.get(code);
  if (cached !== undefined) return cached;

  try {
    const digits = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).resolvedOptions().maximumFractionDigits;
    if (digits === undefined) return null;

    digitsCache.set(code, digits);
    return digits;
  } catch {
    return null;
  }
}
export function minorUnitDigit(currency: string): number | null {
  const code = currency.trim().toUpperCase();

  if (code === "MMK") {
    digitsCache.set(code, 0);
    return 0;
  }

  if (!/^[A-Z]{3}$/.test(code)) return null;

  const cached = digitsCache.get(code);
  if (cached !== undefined) return cached;

  try {
    const digits = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    }).resolvedOptions().maximumFractionDigits;

    if (typeof digits !== "number") return null;

    digitsCache.set(code, digits);
    return digits;
  } catch {
    return null;
  }
}

export function toMinorUnits(
  major: number,
  currency = DEFAULT_CURRENCY,
): number {
  const digits = minorUnitDigit(currency) ?? 2;
  return Math.round(major * 10 ** digits);
}

export function toMajorUnits(minor: number, currency = DEFAULT_CURRENCY) {
  const digits = minorUnitDigit(currency) ?? 2;
  return minor / 10 ** digits;
}

export function formatCurrency(
  minor: number,
  { currency = DEFAULT_CURRENCY, locale = "en" }: FormatCurrencyOptions = {},
): string {
  const code = currency.toUpperCase();
  const digits = minorUnitDigit(code);
  const intlLocale = INIT_LOCALE[locale];

  if (digits === null) {
    return `${new Intl.NumberFormat(intlLocale).format(minor)} ${code}`;
  }

  const major = minor / 10 ** digits;

  if (code === "MMK") {
    const amount = new Intl.NumberFormat(intlLocale, {
      maximumFractionDigits: 0,
    }).format(major);
    return `${amount} ${KYAT_SYMBOL[locale]}`;
  }

  const isWhole = digits === 0 || minor % 10 ** digits === 0;
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: code,
    minimumFractionDigits: isWhole ? 0 : digits,
    maximumFractionDigits: digits,
  }).format(major);
}
