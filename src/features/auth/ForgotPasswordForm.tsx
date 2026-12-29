import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/Button";
import { FormMessage, TextField } from "@/components/ui/Field";
import { friendlyAuthError, requestPasswordReset } from "./authApi";
import { forgotPasswordSchema, type ForgotPasswordValues } from "./schemas";

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = handleSubmit(async ({ email }) => {
    setFormError(null);
    try {
      await requestPasswordReset(email);
      setSentTo(email);
    } catch (error) {
      setFormError(friendlyAuthError(error));
    }
  });

  // The same message appears whether or not the address has an account.
  if (sentTo) {
    return (
      <FormMessage tone="success">
        If {sentTo} has an account, we have sent a link to reset the password.
        Check your inbox and your spam folder. The link works for a limited
        time.
      </FormMessage>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        hint="We will email you a link to choose a new password."
        error={errors.email?.message}
        {...register("email")}
      />
      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}
