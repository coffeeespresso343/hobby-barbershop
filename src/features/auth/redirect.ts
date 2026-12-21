const AUTH_PATH = ["/login", "/register"];

export function safeRedirect(value: unknown, fallback = "/dashboard"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.includes("\\") || /[\u0000-\u001f]/.test(value)) return fallback;
  if (AUTH_PATH.some((p) => value === p || value.startsWith(`${p}?`)))
    return fallback;
  return value;
}
