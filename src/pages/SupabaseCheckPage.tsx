import { useToast } from "@/components/toast/toastContext";
import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useAvailableSlots } from "@/features/booking/queries";
import { supabase } from "@/lib/supabase";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";

async function fetchShop() {
  const { data, error } = await supabase
    .from("shop_settings")
    .select("shop_name, city, timezone, currency, address_line1, address_line2")
    .single();

  if (error) throw error;
  return data;
}

async function fetchServices() {
  const { data, error } = await supabase
    .from("services")
    .select("id, name, price, duration_minutes")
    .order("sort_order");

  if (error) throw error;
  return data;
}

async function fetchSession() {
  const { error, data } = await supabase.auth.getSession();
  if (error) throw error;
  const isAdmin = data.session
    ? (await supabase.rpc("is_admin")).data === true
    : false;
  return { email: data.session?.user.email ?? null, isAdmin };
}

interface Props {
  title: string;
  state: "pending" | "error" | "success";
  children: ReactNode;
}

const Check = ({ title, state, children }: Props) => {
  const badge = {
    pending: "Loading...",
    error: "Failed",
    success: "OK",
  }[state];

  return (
    <section className="border border-line p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="display-md">{title}</h2>
        <p
          className={`label-mono px-2 py-1 ${
            state === "success"
              ? "text-emerald-500 bg-emerald-500/20"
              : "border border-burgundy text-burgundy"
          }`}
        >
          {badge}
        </p>
      </div>
      <pre className="mt-4 overflow-x-auto bg-beige p-4 text-sm whitespace-pre-wrap">
        {children}
      </pre>
    </section>
  );
};
export function SupabaseCheckPage() {
  const shop = useQuery({ queryKey: ["check", "shop"], queryFn: fetchShop });
  const services = useQuery({
    queryKey: ["check", "status"],
    queryFn: fetchServices,
  });
  const session = useQuery({
    queryKey: ["check", "session"],
    queryFn: fetchSession,
  });

  const toast = useToast();

  return (
    <div className="container-page space-y-8 py-16 md:py-24">
      <Button onClick={() => toast.info("Toast info")}>Toast Info</Button>
      <Button
        onClick={() => toast.success("Toast success", { title: "Toast title" })}
      >
        Toast Success
      </Button>
      <Button onClick={() => toast.error("Toast error")}>Toast Error</Button>

      <header>
        <SectionLabel>Development Test</SectionLabel>
        <h2 className="display-lg mt-4">Supabase Test</h2>
      </header>

      <Check title="Shop settings" state={shop.status}>
        {shop.isError ? shop.error.message : JSON.stringify(shop.data, null, 2)}
      </Check>

      <Check title="Services (public read)" state={services.status}>
        {services.isError
          ? services.error?.message
          : JSON.stringify(services.data, null, 2)}
      </Check>

      <Check title="Session and role" state={session.status}>
        {session.isError
          ? session.error.message
          : JSON.stringify(session.data, null, 2)}
      </Check>
    </div>
  );
}
