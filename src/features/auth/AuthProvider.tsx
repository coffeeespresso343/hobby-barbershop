import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AuthContext, type AuthState, type AuthStatus } from "./authContext";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchProfile, profileKey } from "./profile";
import { supabase } from "@/lib/supabase";
import type { Session } from "@supabase/supabase-js";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;

      setSession(data.session);
      setReady(true);
    });

    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      setReady(true);

      // Never leave one person's cached data around for the week
      if (event === "SIGNED_OUT") {
        queryClient.clear();
      }

      return () => {
        active = false;
        data.subscription.unsubscribe();
      };
    });
  }, [queryClient]);

  const userId = session?.user.id ?? null;

  const profileQuery = useQuery({
    queryKey: profileKey(userId ?? "anonymous"),
    queryFn: () => fetchProfile(userId ?? ""),
    enabled: userId !== null,
    staleTime: 5 * 60_000,
  });

  const profile = profileQuery.data ?? null;

  const value = useMemo<AuthState>(() => {
    let status: AuthStatus;
    if (!ready) status = "loading";
    else if (!session) status = "anonymous";
    else if (profileQuery.isPending) status = "loading";
    else status = "authenticated";

    const role = session ? (profile?.role ?? "customer") : null;

    return {
      status,
      session,
      user: session?.user ?? null,
      profile,
      role,
      isAdmin: role === "admin",
    };
  }, [ready, session, profile, profileQuery.isPending]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
