import { getMediaUrl } from "@/lib/media";
import { supabase } from "@/lib/supabase";
import type { Barber } from "@/types/content";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const bookingKeys = {
  barbers: ["barbers"] as const,
  slotsAll: ["slots"] as const,
  slots: (barberId: string, serviceId: string, date: string) => [
    "slots",
    barberId,
    serviceId,
    date,
  ],
  closedDates: (barberId: string) => ["closures", "dates", barberId] as const,
};

async function fetchBarbers(): Promise<Barber[]> {
  const { data, error } = await supabase
    .from("barbers")
    .select("id, name, bio, photo_path, is_owner")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");

  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    bio: row.bio,
    photoUrl: getMediaUrl(row.photo_path),
    isOwner: row.is_owner,
  }));
}

export function useBarbers() {
  return useQuery({ queryKey: bookingKeys.barbers, queryFn: fetchBarbers });
}

const toSet = (dates: string[]): ReadonlySet<string> => new Set(dates);

/**
 * Days this barber cannot be booked (holidays for the whole shop plus the
 * barber's own days off), as "YYYY-MM-DD" shop dates. The reason is never sent.
 */
export function useClosedDates(barberId: string | null) {
  return useQuery({
    queryKey: bookingKeys.closedDates(barberId ?? ""),
    queryFn: async (): Promise<string[]> => {
      const { data, error } = await supabase.rpc("get_closed_dates", {
        p_barber_id: barberId ?? "",
      });
      if (error) throw error;
      return data ?? [];
    },
    select: toSet,
    enabled: barberId !== null,
    staleTime: 60_000,
  });
}

export function useAvailableSlots(
  barberId: string | null,
  serviceId: string | null,
  date: string | null,
) {
  return useQuery({
    queryKey: bookingKeys.slots(barberId ?? "", serviceId ?? "", date ?? ""),
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_available_slots", {
        p_barber_id: barberId ?? "",
        p_service_id: serviceId ?? "",
        p_date: date ?? "",
      });

      if (error) throw error;

      return data ?? [];
    },
    enabled: barberId !== null && serviceId !== null && date !== null,
    staleTime: 15_000,
    refetchOnWindowFocus: true,
  });
}

interface BookInput {
  barberId: string;
  serviceId: string;
  startsAt: string;
  notes: string;
}

export function useBookAppointment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: BookInput): Promise<string> => {
      const { data, error } = await supabase.rpc("book_appointment", {
        p_barber_id: input.barberId,
        p_service_id: input.serviceId,
        p_starts_at: input.startsAt,
        p_notes: input.notes,
      });

      if (error) throw error;
      return data;
    },

    // Success or failure, the slot lists are out of date now.

    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: bookingKeys.slotsAll });
    },
    onSuccess: () => {
      // Store the customer's appointments under this prefix.
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });
}
