import { useMutation, useQuery } from "@tanstack/react-query";
import { ADMIN_KEYS, useRefreshAfterWrite } from "../shared";
import type { HoursRow } from "./helpers";
import { supabase } from "@/lib/supabase";

export function useAdminHours() {
  return useQuery({
    queryKey: ADMIN_KEYS.hours,
    queryFn: async (): Promise<HoursRow[]> => {
      const { data, error } = await supabase
        .from("business_hours")
        .select("weekday, is_closed, opens_at, closes_at")
        .order("weekday");

      if (error) throw error;
      return data.map((row) => ({
        weekday: row.weekday,
        isClosed: row.is_closed,
        opensAt: row.opens_at.slice(0, 5),
        closesAt: row.closes_at.slice(0, 5),
      }));
    },
  });
}

export function useSaveHours() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (rows: HoursRow[]) => {
      const results = await Promise.all(
        rows.map((r) =>
          supabase
            .from("business_hours")
            .update({
              is_closed: r.isClosed,
              opens_at: r.opensAt,
              closes_at: r.closesAt,
            })
            .eq("weekday", r.weekday)
            .select("weekday"),
        ),
      );
      for (const { data, error } of results) {
        if (error) throw error;
        if (!data || data.length === 0) throw new Error("not_authorized");
      }
    },
    onSettled: refresh,
  });
}
