export type AppointmentStatus =
  | "confirmed"
  | "cancelled"
  | "completed"
  | "now_show";

export interface Appointment {
  id: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  price: number;
  notes: string;
  serviceName: string;
  barberName: string;
  canCancel: boolean;
}
