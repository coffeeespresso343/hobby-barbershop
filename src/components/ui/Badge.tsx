import type { AppointmentStatus } from "@/features/appointment/types";
import { cn } from "@/lib/cn";

interface AppointmentStatusBadgeProps {
  status: AppointmentStatus;
  className?: string;
}

const statusConfig: Record<
  AppointmentStatus,
  { label: string; className: string }
> = {
  confirmed: {
    label: "Confirmed",
    className: "bg-emerald-50 text-emerald-800",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-red-50 text-red-800",
  },
  completed: {
    label: "Completed",
    className: "bg-burgundy/10 text-burgundy",
  },
  no_show: {
    label: "No Show",
    className: "bg-amber-50 text-amber-800",
  },
};

export function AppointmentStatusBadge({
  status,
  className,
}: AppointmentStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1",
        "label-mono text-[10px] uppercase tracking-wider",
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
