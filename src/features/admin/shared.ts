import { useQueryClient } from "@tanstack/react-query";

export const ADMIN_KEYS = {
  all: ["all"] as const,
  appointments: (from: string, to: string) =>
    ["admin", "appointments", from, to] as const,
  analytics: (from: string, to: string) =>
    ["admin", "analytics", from, to] as const,
  services: ["admin", "services"] as const,
  barbers: ["admin", "barbers"] as const,
  hours: ["admin", "hours"] as const,
  settings: ["admin", "settings"] as const,
  gallery: ["admin", "gallery"] as const,
  closures: ["admin", "closures"] as const,
  walkIns: (from: string, to: string) =>
    ["admin", "walk_ins", from, to] as const,

  users: (search: string, role: string, page: number) =>
    ["admin", "users", search, role, page] as const,
  userAppointments: (userId: string) =>
    ["admin", "user-appointments", userId] as const,
};

export function useRefreshAfterWrite() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ADMIN_KEYS.all,
      }),
      ...["service", "barbers", "gallery", "shop", "slots", "closures"].map(
        (key) =>
          queryClient.invalidateQueries({
            queryKey: [key],
          }),
      ),
    ]);
  };
}
/**
 * Postgres error code,
 * @param error
 * @returns
 */
export function errorCode(error: unknown): string {
  return typeof error === "object" && error !== null && "code" in error
    ? String((error as { code: unknown }).code)
    : "";
}

export function errorText(error: unknown): string {
  if (error instanceof Error) return error.message;
  return typeof error === "object" && error !== null && "message" in error
    ? String((error as { message: unknown }).message)
    : "";
}

export function saveErrorMessage(error: unknown, what: string): string {
  if (
    errorCode(error) === "42501" ||
    /not_authorized|row-level security/i.test(errorText(error))
  ) {
    return "You do not have permission to do that. Login in as an admin.";
  }

  if (errorCode(error) === "23503") {
    return `This ${what} is used by existing bookings, so it cannot be deleted. Deactive it instead.`;
  }

  return `We could not saved the ${what}. Please try again.`;
}
