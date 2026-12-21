import { Button } from "@/components/ui/Button";
import { FormMessage, PasswordField, TextField } from "@/components/ui/Field";
import { ArrowRight, Loader } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { registerSchema, type RegisterValues } from "./schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { friendlyAuthError, signUp } from "./authApi";
import { Link } from "react-router-dom";

const RegisterFrom = () => {
  const [formError, setFormError] = useState<string | null>(null);
  const [checkEmail, setCheckEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const needsConfirmation = await signUp(values);
      if (needsConfirmation) setCheckEmail(values.email);
    } catch (error) {
      setFormError(friendlyAuthError(error));
    }
  });

  if (checkEmail) {
    return (
      <div className="space-y-6 text-center">
        <FormMessage tone="success">
          Check your inbox. If {checkEmail} can be used for a new account, we
          have sent a confirmation link to it.
        </FormMessage>
        <Link
          to="/login"
          className="flex items-center gap-2 w-fit border-b border-burgundy pb-1 text-burgundy hover:text-espresso"
        >
          Go to login
          <ArrowRight size={16} />
        </Link>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}
      <TextField
        label="Full name"
        autoComplete="name"
        {...register("fullName")}
        error={errors.fullName?.message}
      />
      <TextField
        label="Phone (optional)"
        type="tel"
        autoComplete="tel"
        inputMode="tel"
        hint="Helps the reach you about a book."
        {...register("phone")}
        error={errors.phone?.message}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        {...register("email")}
        error={errors.email?.message}
      />
      <PasswordField
        label="Password"
        autoComplete="new-password"
        hint="At least 8 characters"
        {...register("password")}
        error={errors.password?.message}
      />
      <PasswordField
        label="Repeat password"
        autoComplete="new-password"
        {...register("confirmPassword")}
        error={errors.confirmPassword?.message}
      />
      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full justify-center"
      >
        {isSubmitting ? (
          <>
            <Loader size={16} strokeWidth={2.5} className="animate-spin" />
            Creating account...
          </>
        ) : (
          <>Create account</>
        )}
      </Button>
    </form>
  );
};
export default RegisterFrom;
