import { Link } from "react-router-dom";
import { ButtonLink } from "@/components/ui/Button";
import { useAuth } from "@/features/auth/authContext";
import { ResetPasswordForm } from "@/features/auth/ResetPasswordForm";
import AuthShell from "@/features/auth/AuthShell";

/**
 * The link in the reset email lands here. Supabase turns the link into a
 * short session, so a visitor with no session opened it too late or by hand.
 * This route is deliberately NOT inside <GuestOnly />.
 */
export function ResetPasswordPage() {
  const { status } = useAuth();

  return (
    <AuthShell
      eyebrow="Almost there"
      headlines={["Fresh start,", "same chair."]}
      blurb="Choose a new password. You will stay logged in on this device."
      title="Choose a new password."
      footer={
        <p>
          <Link
            to="/login"
            className="border-b border-burgundy text-burgundy hover:text-espresso"
          >
            Back to log in
          </Link>
        </p>
      }
    >
      {status === "loading" ? (
        <p role="status" className="label-mono text-muted">
          Checking your link…
        </p>
      ) : status === "anonymous" ? (
        <div role="alert" className="space-y-5 border border-burgundy p-5">
          <p className="text-espresso">
            This reset link has expired or was already used. Request a new one
            to continue.
          </p>
          <ButtonLink to="/forgot-password" variant="secondary">
            Request a new link
          </ButtonLink>
        </div>
      ) : (
        <ResetPasswordForm />
      )}
    </AuthShell>
  );
}
