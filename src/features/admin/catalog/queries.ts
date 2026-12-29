import { useMutation, useQuery } from "@tanstack/react-query";
import { ADMIN_KEYS, useRefreshAfterWrite } from "../shared";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/database";
import { removeImage } from "@/lib/mediaUpload";

type ServiceInsert = Database["public"]["Tables"]["services"]["Insert"];
type BarberInsert = Database["public"]["Tables"]["barbers"]["Insert"];

export interface AdminService {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
  sortOrder: number;
}

export interface AdminBarber {
  id: string;
  name: string;
  photoPath: string | null;
  bio: string;
  isActive: boolean;
  sortOrder: number;
  isOwner: boolean;
}

export function useAdminServices() {
  return useQuery({
    queryKey: ADMIN_KEYS.services,
    queryFn: async (): Promise<AdminService[]> => {
      const { data, error } = await supabase
        .from("services")
        .select(
          "id, name, description, price, duration_minutes, is_active, sort_order",
        )
        .order("sort_order")
        .order("name");

      if (error) throw error;
      return data.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        price: r.price,
        durationMinutes: r.duration_minutes,
        isActive: r.is_active,
        sortOrder: r.sort_order,
      }));
    },
  });
}

export function useAdminBarbers() {
  return useQuery({
    queryKey: ADMIN_KEYS.barbers,
    queryFn: async (): Promise<AdminBarber[]> => {
      const { data, error } = await supabase
        .from("barbers")
        .select("id, name, photo_path, bio, is_active, sort_order, is_owner")
        .order("sort_order")
        .order("name");

      if (error) throw error;

      return data.map((r) => ({
        id: r.id,
        name: r.name,
        photoPath: r.photo_path ?? null,
        bio: r.bio,
        isActive: r.is_active,
        sortOrder: r.sort_order,
        isOwner: r.is_owner,
      }));
    },
  });
}

function assertChanged(rows: unknown[] | null) {
  if (!rows || rows.length === 0) throw new Error("not_authorized");
}

export function useSaveService() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (vars: { id?: string; payload: ServiceInsert }) => {
      if (vars.id) {
        const { data, error } = await supabase
          .from("services")
          .update(vars.payload)
          .eq("id", vars.id)
          .select("id");

        if (error) throw error;
        assertChanged(data);
      } else {
        const { error } = await supabase.from("services").insert(vars.payload);
        if (error) throw error;
      }
    },
    onSettled: refresh,
  });
}

export function useDeleteService() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data, error } = await supabase
        .from("services")
        .delete()
        .eq("id", id)
        .select("id");

      if (error) throw error;

      assertChanged(data);
    },
    onSettled: refresh,
  });
}

export function useSaveBarber() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (vars: { id?: string; payload: BarberInsert }) => {
      if (vars.id) {
        const { data, error } = await supabase
          .from("barbers")
          .update(vars.payload)
          .eq("id", vars.id)
          .select("id");

        if (error) throw error;
        assertChanged(data);
      } else {
        const { error } = await supabase.from("barbers").insert(vars.payload);
        if (error) throw error;
      }
    },
    onSettled: refresh,
  });
}

export function useSetBarberPhoto() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (vars: { id: string; photoPath: string | null }) => {
      const { data, error } = await supabase
        .from("barbers")
        .update({ photo_path: vars.photoPath })
        .eq("id", vars.id)
        .select("id");

      if (error) throw error;
      assertChanged(data);
    },
    onSettled: refresh,
  });
}

export function useDeleteBarber() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (barbar: AdminBarber) => {
      const { data, error } = await supabase
        .from("barbers")
        .delete()
        .eq("id", barbar.id)
        .select("id");

      if (error) throw error;
      assertChanged(data);
      await removeImage(barbar.photoPath);
    },

    onSettled: refresh,
  });
}
