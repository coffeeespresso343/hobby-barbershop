import type { AppointmentStatus } from "@/features/appointment/types";

export interface AdminAppointment {
  id: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  priceMinor: number;
  notes: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  serviceName: string;
  barberId: string;
  barberName: string;
}
