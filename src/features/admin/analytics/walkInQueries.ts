import { useMutation, useQuery } from "@tanstack/react-query";
import { ADMIN_KEYS, useRefreshAfterWrite } from "../shared";
import { supabase } from "@/lib/supabase";
import { toWalkInPayload, type WalkInValues } from "./walkInSchema";

export interface WalkIn {
  id: string;
  earnedOn: string;
  amount: number;
  barbarName: string;
  note: string;
}

export function useAdminWalkIns(from: string, to: string) {
  return useQuery({
    queryKey: ADMIN_KEYS.walkIns(from, to),
    queryFn: async (): Promise<WalkIn[]> => {
      const { data, error } = await supabase.rpc("admin_list_walk_ins", {
        p_from: from,
        p_to: to,
      });
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: row.id,
        earnedOn: row.earned_on,
        amount: row.amount,
        barbarName: row.barber_name,
        note: row.note,
      }));
    },
  });
}

export function useAddWalkIn(currency: string) {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (values: WalkInValues): Promise<string> => {
      const { error, data } = await supabase.rpc(
        "admin_add_walk_in",
        toWalkInPayload(values, currency),
      );
      if (error) throw error;
      return data;
    },
    onSettled: refresh,
  });
}

export function useDeleteWalkIn() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase.rpc("admin_delete_walk_in", {
        p_id: id,
      });
      if (error) throw error;
    },
    onSettled: refresh,
  });
}
