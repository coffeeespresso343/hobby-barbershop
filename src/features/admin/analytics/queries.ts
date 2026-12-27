import { useQuery } from "@tanstack/react-query";
import { ADMIN_KEYS } from "../shared";
import { parseAnalytics, type Analytics } from "./model";
import { supabase } from "@/lib/supabase";

export function useAdminAnalytics(from: string, to: string) {
  return useQuery({
    queryKey: ADMIN_KEYS.analytics(from, to),
    queryFn: async (): Promise<Analytics> => {
      const { data, error } = await supabase.rpc("admin_analytics", {
        p_from: from,
        p_to: to,
      });
      if (error) throw error;
      return parseAnalytics(data);
    },
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });
}
