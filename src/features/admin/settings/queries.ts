import type { Database } from "@/types/database";
import { useMutation, useQuery } from "@tanstack/react-query";
import { ADMIN_KEYS, useRefreshAfterWrite } from "../shared";
import { supabase } from "@/lib/supabase";

export type SettingsRow = Database["public"]["Tables"]["shop_settings"]["Row"];
type SettingsUpdate = Database["public"]["Tables"]["shop_settings"]["Update"];

export function useAdminSettings() {
  return useQuery({
    queryKey: ADMIN_KEYS.settings,
    queryFn: async (): Promise<SettingsRow | null> => {
      const { data, error } = await supabase
        .from("shop_settings")
        .select("*")
        .maybeSingle();
      if (error) throw error;
      return data as SettingsRow | null;
    },
  });
}

export function useSaveSettings() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (payload: SettingsUpdate) => {
      const { data, error } = await supabase
        .from("shop_settings")
        .update(payload)
        .eq("id", true)
        .select("id");

      if (error) throw error;
      if (!data || data.length === 0) throw new Error("not_authorized.");
    },
    onSettled: refresh,
  });
}
