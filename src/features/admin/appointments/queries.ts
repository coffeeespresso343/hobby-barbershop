import { supabase } from "@/lib/supabase";
import type { AdminAppointment } from "./types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ADMIN_KEYS } from "../shared";
import type { AppointmentStatus } from "@/features/appointment/types";

async function fetchAdminAppointments(
  from: string,
  to: string,
): Promise<AdminAppointment[]> {
  const { data, error } = await supabase.rpc("admin_list_appointments", {
    p_from: from,
    p_to: to,
  });
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    status: row.status,
    priceMinor: row.price,
    notes: row.notes,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerEmail: row.customer_email,
    serviceName: row.service_name,
    barberId: row.barber_id,
    barberName: row.barber_name,
  }));
}

export function useAdminAppointments(from: string, to: string) {
  return useQuery({
    queryKey: ADMIN_KEYS.appointments(from, to),
    queryFn: () => fetchAdminAppointments(from, to),
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
}

export function useSetAppointmentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vars: {
      id: string;
      status: AppointmentStatus;
    }): Promise<void> => {
      const { error } = await supabase.rpc("admin_set_appointment_status", {
        p_appointment_id: vars.id,
        p_status: vars.status,
      });

      if (error) throw error;
    },
    onSettled: () => {
      void queryClient.invalidateQueries({
        queryKey: ["admin", "appointments"],
      });
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["slots"] });
    },
  });
}
