export const ADMIN_SECTIONS = [
  { id: "appointments", label: "Appointments" },
  { id: "analytics", label: "Analytics" },
  { id: "services", label: "Services" },
  { id: "barbers", label: "Barbers" },
  { id: "hours", label: "Hours" },
  { id: "days-off", label: "Days off" },
  { id: "gallery", label: "Gallery" },
  { id: "users", label: "Users" },
  { id: "settings", label: "Settings" },
] as const;

export type AdminSection = (typeof ADMIN_SECTIONS)[number]["id"];

export function parseSection(value: string | null): AdminSection {
  return ADMIN_SECTIONS.find((s) => s.id === value)?.id ?? "appointments";
}
