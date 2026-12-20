import { z } from "zod";

/**
 * Reads the payload of a JWT-style key and returns its `role` claim.
 * Legacy Supabase keys are JWTs, and the service-role key carries
 * `"role": "service_role"`. Returns null for anything that is not a JWT.
 */
export function readJwtRole(key: string): string | null {
  const parts = key.split(".");
  const payload = parts[1];
  if (parts.length !== 3 || !payload) return null;

  try {
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const json = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const claims: unknown = JSON.parse(json);
    if (
      typeof claims === "object" &&
      claims !== null &&
      "role" in claims &&
      typeof claims.role === "string"
    ) {
      return claims.role;
    }
  } catch {
    // Not a decodable JWT. Treat it as an opaque key.
  }
  return null;
}

/** True for keys that must never ship in browser code. */
export function isPrivilegedKey(key: string): boolean {
  return key.startsWith("sb_secret_") || readJwtRole(key) === "service_role";
}

const envSchema = z
  .object({
    VITE_SUPABASE_URL: z.url(
      "must be a full URL such as https://abc.supabase.co",
    ),
    VITE_SUPABASE_ANON_KEY: z.string().min(20, "is missing or too short"),
  })
  .superRefine((value, ctx) => {
    if (isPrivilegedKey(value.VITE_SUPABASE_ANON_KEY)) {
      ctx.addIssue({
        code: "custom",
        path: ["VITE_SUPABASE_ANON_KEY"],
        message:
          "is a service-role or secret key. Use the public anon (publishable) key. Never ship a secret key in frontend code.",
      });
    }
  });

export type AppEnv = z.infer<typeof envSchema>;

/** Validates raw environment values. Throws one readable error listing every problem. */
export function parseEnv(raw: unknown): AppEnv {
  const parsed = envSchema.safeParse(raw);
  if (parsed.success) return parsed.data;

  const details = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(
    `Invalid environment variables:\n${details}\n` +
      "Copy .env.example to .env.local, fill it in, then restart the dev server.",
  );
}
