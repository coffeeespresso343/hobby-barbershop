import { Link } from "react-router-dom";
import { ForgotPasswordForm } from "@/features/auth/ForgotPasswordForm";
import AuthShell from "@/features/auth/AuthShell";

export function ForgotPasswordPage() {
  return (
    <AuthShell
      eyebrow="Locked out"
      headlines={["It happens", "to everyone."]}
      blurb="Tell us your email and we will send a link to choose a new password."
      title="Reset your password."
      footer={
        <p>
          Remembered it?{" "}
          <Link
            to="/login"
            className="border-b border-burgundy text-burgundy hover:text-espresso"
          >
            Back to log in
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
