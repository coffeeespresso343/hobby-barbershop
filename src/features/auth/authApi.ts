import { supabase } from "@/lib/supabase";
import type { LoginValues, RegisterValues } from "./schemas";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "The email or password is incorrect.",
  email_not_confirmed:
    "Confirm your email first. Check your inbox for the link we sent.",
  user_already_exists:
    "An account with this email already exists. Try logging in instead.",
  email_exists:
    "An account with this email already exists. Try logging in instead.",
  weak_password: "Choose a stronger password of at least 8 characters.",
  over_request_rate_limit: "Too many attempts. Wait a minute and try again.",
  over_email_send_rate_limit:
    "Too many emails were sent. Wait a few minutes and try again.",
  signup_disabled: "New sign-ups are turned off right now.",
};

export function friendlyAuthError(error: unknown): string {
  if (error instanceof Error) {
    const code = "code" in error ? String(error.code) : "";
    const known = MESSAGES[code];
    if (known) return known;
    if (error.name === "AuthRetryableFetchError") {
      return "We could not reach the server. Check your connection and try again.";
    }
  }
  return "Something went wrong. Please try again.";
}

export async function signIn({ email, password }: LoginValues): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) throw error;
}

/**
 * Returns true when email confirmation is required (no session yet)
 * @param values
 * @returns
 */
export async function signUp(values: RegisterValues): Promise<boolean> {
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: {
      data: {
        full_name: values.fullName,
        phone: values.phone,
      },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  });
  if (error) throw error;

  return data.session === null;
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
