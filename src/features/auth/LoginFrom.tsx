import { Button } from "@/components/ui/Button";
import { FormMessage, PasswordField, TextField } from "@/components/ui/Field";
import { Loader, LogIn } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { loginSchema, type LoginValues } from "./schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { friendlyAuthError, signIn } from "./authApi";
import { useToast } from "@/components/toast/toastContext";
import { Link } from "react-router-dom";

const LoginFrom = () => {
  const toast = useToast();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await signIn(values);
      toast.success("Welcome back to Hobby Barbershop", {
        title: "Login successful",
      });
    } catch (error) {
      setFormError(friendlyAuthError(error));
      toast.error("Failed to login.");
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {formError ? <FormMessage tone="error">{formError}</FormMessage> : null}
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        inputMode="email"
        placeholder="you@example.com"
        {...register("email")}
        error={errors.email?.message}
      />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        placeholder="Enter your password"
        {...register("password")}
        error={errors.password?.message}
      />
      <p className="-mt-2 text-sm">
        <Link
          to="/forgot-password"
          className="border-b border-burgundy text-burgundy hover:text-espresso"
        >
          Forgot your password?
        </Link>
      </p>
      <Button
        type="submit"
        size="lg"
        disabled={isSubmitting}
        className="w-full justify-center"
      >
        {isSubmitting ? (
          <>
            <Loader size={16} strokeWidth={2.5} className="animate-spin" />
            Logging in...
          </>
        ) : (
          <>
            <LogIn size={16} strokeWidth={2.5} />
            Login
          </>
        )}
      </Button>
    </form>
  );
};

export default LoginFrom;
