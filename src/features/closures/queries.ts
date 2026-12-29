import { useMutation, useQuery } from "@tanstack/react-query";
import { ADMIN_KEYS, useRefreshAfterWrite } from "../admin/shared";
import { supabase } from "@/lib/supabase";
import { toClosurePayload, type ClosureValues } from "./schemas";

export interface AdminClosure {
  id: string;
  startsOn: string;
  endsOn: string;
  /** Null means the whole shop. */
  barberId: string | null;
  barberName: string | null;
  reason: string;
  /** Confirmed future bookings that fall inside these days. */
  affectedCount: number;
}

export function useAdminClosures() {
  return useQuery({
    queryKey: ADMIN_KEYS.closures,
    queryFn: async (): Promise<AdminClosure[]> => {
      const { data, error } = await supabase.rpc("admin_list_closures");
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: row.id,
        startsOn: row.starts_on,
        endsOn: row.ends_on,
        barberId: row.barber_id,
        barberName: row.barber_name,
        reason: row.reason,
        affectedCount: row.affected_count,
      }));
    },
  });
}

/** Resolves with how many confirmed bookings fall inside the new days. */
export function useAddClosure() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (values: ClosureValues): Promise<number> => {
      const { data, error } = await supabase.rpc(
        "admin_add_closure",
        toClosurePayload(values),
      );
      if (error) throw error;
      return data ?? 0;
    },
    onSettled: refresh,
  });
}

export function useDeleteClosure() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase.rpc("admin_delete_closure", {
        p_id: id,
      });
      if (error) throw error;
    },
    onSettled: refresh,
  });
}
