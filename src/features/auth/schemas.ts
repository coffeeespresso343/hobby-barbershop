import z, { string } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .pipe(z.email("Enter a valid email address."));

const fullName = z
  .string()
  .trim()
  .min(2, "Enter your full name.")
  .max(100, "Use 100 characters or fewer.");

const phone = z
  .string()
  .trim()
  .max(30, "Use 30 characters or fewer.")
  .regex(/^$|^\+?[\d\s\-()]{6,}$/, "Enter a valid phone number.");

const newPassword = string()
  .trim()
  .min(8, "Use at least 8 characters")
  .max(72, "Use 72 characters or fewer.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const registerSchema = z
  .object({
    fullName,
    phone,
    email,
    password: newPassword,
    confirmPassword: z.string().trim().min(1, "Repeat your password."),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({
    password: newPassword,
    confirmPassword: z.string().min(1, "Repeat your password."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const profileSchema = z.object({
  fullName,
  phone,
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
