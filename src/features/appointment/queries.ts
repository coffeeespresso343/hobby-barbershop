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
    barberId: row.barber_id,
    canReschedule: row.can_reschedule,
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

/**
 * Free start times on a date for moving ONE booking: same barber, same length.
 * The key starts with "slots" so every booking refreshes these too.
 */
export function useRescheduleSlots(appointmentId: string, date: string | null) {
  return useQuery({
    queryKey: ["slots", "reschedule", appointmentId, date ?? ""],
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase.rpc("get_reschedule_slots", {
        p_appointment_id: appointmentId,
        p_date: date ?? "",
      });
      if (error) throw error;
      return data ?? [];
    },
    enabled: date !== null,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
}

/** Moves a booking through reschedule_appointment(), which re-checks everything. */
export function useRescheduleAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (vars: {
      appointmentId: string;
      startsAt: string;
    }): Promise<void> => {
      const { error } = await supabase.rpc("reschedule_appointment", {
        p_appointment_id: vars.appointmentId,
        p_new_starts_at: vars.startsAt,
      });
      if (error) throw error;
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
      void queryClient.invalidateQueries({ queryKey: ["slots"] });
      void queryClient.invalidateQueries({
        queryKey: ["admin", "appointments"],
      });
    },
  });
}
