export type AppRole = "customer" | "admin";

export interface Profile {
  id: string;
  fullName: string;
  phone: string;
  role: AppRole;
}
