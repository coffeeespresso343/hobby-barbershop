import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PAGE_SIZE, type RoleFilter } from "./helpers";
import { ADMIN_KEYS } from "../shared";
import { supabase } from "@/lib/supabase";
import type { AppointmentStatus } from "@/features/appointment/types";

export interface AdminUser {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  role: "customer" | "admin";
  joinedAt: string;
  lastSignInAt: string | null;
  bookings: number;
  upcoming: number;
  completed: number;
  lost: number;
  lastVisit: string | null;
  spentAmount: number;
}

export interface UserPage {
  users: AdminUser[];
  total: number;
}

export function useAdminUsers(vars: {
  search: string;
  role: RoleFilter;
  page: number;
}) {
  return useQuery({
    queryKey: ADMIN_KEYS.users(vars.search, vars.role, vars.page),
    queryFn: async (): Promise<UserPage> => {
      const { data, error } = await supabase.rpc("admin_list_users", {
        p_search: vars.search,
        p_role: vars.role === "all" ? null : vars.role,
        p_limit: PAGE_SIZE,
        p_offset: vars.page * PAGE_SIZE,
      });
      if (error) throw error;
      const rows = data ?? [];

      return {
        total: rows[0]?.total_count ?? 0,
        users: rows.map((row) => ({
          id: row.id,
          fullName: row.full_name,
          phone: row.phone,
          email: row.email,
          role: row.role,
          joinedAt: row.created_at,
          lastSignInAt: row.last_sign_in_at,
          bookings: row.bookings,
          upcoming: row.upcoming,
          completed: row.completed,
          lost: row.lost,
          lastVisit: row.last_visit,
          spentAmount: row.spent_amount,
        })),
      };
    },
    placeholderData: keepPreviousData,
    staleTime: 15_000,
  });
}

export interface UserAppointment {
  id: string;
  startsAt: string;
  status: AppointmentStatus;
  price: number;
  serviceName: string;
  barberName: string;
}

export function useUserAppointments(userId: string, enabled: boolean) {
  return useQuery({
    queryKey: ADMIN_KEYS.userAppointments(userId),
    queryFn: async (): Promise<UserAppointment[]> => {
      const { data, error } = await supabase.rpc("admin_user_appointments", {
        p_user_id: userId,
      });
      if (error) throw error;
      return (data ?? []).map((row) => ({
        id: row.id,
        startsAt: row.starts_at,
        status: row.status,
        price: row.price,
        serviceName: row.service_name,
        barberName: row.barber_name,
      }));
    },
    enabled,
    staleTime: 15_000,
  });
}
