export type AppointmentStatus =
  | "confirmed"
  | "cancelled"
  | "completed"
  | "no_show";

export interface Appointment {
  id: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  price: number;
  notes: string;
  serviceName: string;
  barberName: string;
  /**
   * Decided by the database clock and the shop's cancellation cutoff.
   */
  canCancel: boolean;
  barberId: string;
  canReschedule: boolean;
}
