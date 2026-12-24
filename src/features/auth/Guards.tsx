import { Navigate, Outlet, useLocation } from "react-router-dom";
import type { AppRole } from "./types";
import { useAuth } from "./authContext";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { ButtonLink } from "@/components/ui/Button";
import { safeRedirect } from "./redirect";
import { Loader } from "lucide-react";

export function AuthLoading() {
  return (
    <div className="container-page flex min-h-[60vh] items-center py-20">
      <p className="label-mono flex gap-2 text-muted">
        <Loader size={16} className="animate-spin" />
        Checking your account...
      </p>
    </div>
  );
}

interface LocationState {
  from?: string;
}
export function RequiredAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <AuthLoading />;
  if (status === "anonymous") {
    const from = `${location.pathname}${location.search}`;
    return (
      <Navigate to="/login" replace state={{ from } satisfies LocationState} />
    );
  }
  return <Outlet />;
}

function Forbidden() {
  return (
    <section className="container-page min-h-[60vh] py-20 md:py-28">
      <SectionLabel>Access</SectionLabel>
      <h1 className="display-lg mt-6 max-w-3xl">Staff only.</h1>
      <p className="mt-6 max-w-xl text-muted">
        Your account do not have acess to this page.
      </p>
      <ButtonLink to="/dashboard" variant="secondary" className="mt-8">
        Back to your account
      </ButtonLink>
    </section>
  );
}

export function RequiredRole({ role }: { role: AppRole }) {
  const { status, role: current } = useAuth();

  if (status === "loading") return <AuthLoading />;
  if (current !== role) return <Forbidden />;
  return <Outlet />;
}

export function GuestOnly() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === "loading") return <AuthLoading />;
  if (status === "authenticated") {
    const from = (location.state as LocationState | null)?.from;
    return <Navigate to={safeRedirect(from)} replace />;
  }
  return <Outlet />;
}
