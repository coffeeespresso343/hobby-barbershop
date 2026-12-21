import { supabase } from "@/lib/supabase";
import type { Profile } from "./types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "./authContext";
import type { ProfileValues } from "./schemas";

export const profileKey = (userId: string) => ["profiles", userId] as const;
const COLUMNS = "id, full_name, phone, role";
interface ProfileRow {
  id: string;
  full_name: string;
  phone: string;
  role: Profile["role"];
}

function toProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    role: row.role,
  };
}
export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select(COLUMNS)
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data ? toProfile(data) : null;
}

/**
 * Customers can change only their own name and phone
 * @returns
 */
export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();

  return useMutation({
    mutationFn: async (values: ProfileValues): Promise<Profile> => {
      if (!user) throw new Error("Not signed in");

      const { data, error } = await supabase
        .from("profiles")
        .update({ full_name: values.fullName, phone: values.phone })
        .eq("id", user.id)
        .select(COLUMNS)
        .single();

      if (error) throw error;
      return toProfile(data);
    },
    onSuccess: (profile) =>
      queryClient.setQueryData(profileKey(profile.id), profile),
  });
}
