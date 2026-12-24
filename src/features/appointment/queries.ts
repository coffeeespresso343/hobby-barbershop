import { supabase } from "@/lib/supabase";
import type { Appointment } from "./types";
import { useAuth } from "../auth/authContext";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const appointmentKeys = {
  mine: (userId: string) => ["appointments", userId] as const,
};

async function fetchMyAppointments(): Promise<Appointment[]> {
  const { data, error } = await supabase.rpc("get_my_appointments");

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    status: row.status,
    price: row.price,
    notes: row.notes,
    serviceName: row.service_name,
    barberName: row.barber_name,
    canCancel: row.can_cancel,
  }));
}

export function useMyAppointment() {
  const { user } = useAuth();
  return useQuery({
    queryKey: appointmentKeys.mine(user?.id ?? "anonymous"),
    queryFn: fetchMyAppointments,
    enabled: user !== null,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (appintmentId: string): Promise<void> => {
      const { error } = await supabase.rpc("cancel_appointment", {
        p_appointment_id: appintmentId,
      });
      if (error) throw error;
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["slots"] });
    },
  });
}
