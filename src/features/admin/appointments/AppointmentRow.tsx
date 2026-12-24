import { useToast } from "@/components/toast/toastContext";
import type { AdminAppointment } from "./types";
import { formatSlotTime } from "@/features/booking/time";
import { formatCurrency } from "@/lib/format";
import { availableActions, statusErrorMessage } from "./helpers";
import { cn } from "@/lib/cn";
import { useState } from "react";
import Reveal from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { useSetAppointmentStatus } from "./queries";
import { Loader } from "lucide-react";
import type { AppointmentStatus } from "@/features/appointment/types";
import { AppointmentStatusBadge } from "@/components/ui/Badge";

const statusStyles: Record<AppointmentStatus, string> = {
  confirmed: "text-emerald-800 bg-emerald-50",

  cancelled: "text-red-800 bg-red-50",

  completed: "text-burgundy bg-[#542228]/10",

  no_show: "text-amber-800 bg-amber-50",
};

interface Props {
  appointment: AdminAppointment;
  timeZone: string;
  currency: string;
}
const AppointmentRow = ({ appointment: a, timeZone, currency }: Props) => {
  const toast = useToast();
  const setStatus = useSetAppointmentStatus();

  const [confirming, setConfirming] = useState<null | {
    status: AdminAppointment["status"];
    label: string;
  }>(null);
  const [pendingStatus, setPendingStatus] = useState<
    AdminAppointment["status"] | null
  >(null);

  const actions = availableActions(a);
  const dim = a.status === "cancelled";

  const run = (next: AdminAppointment["status"], done: string) => {
    setPendingStatus(next);

    setStatus.mutate(
      { id: a.id, status: next },
      {
        onSuccess: () => {
          toast.success(done, { title: "Booking status updated!" });
          setConfirming(null);
        },
        onError: (error) => {
          toast.error(statusErrorMessage(error), {
            title: "Failed to update!",
          });
          setConfirming(null);
        },
        onSettled: () => {
          setPendingStatus(null);
        },
      },
    );
  };

  return (
    <li
      className={cn(
        "grid gap-x-6 gap-y-3 rounded-2xl border border-line p-5 md:grid-cols-[9rem_1fr]",
        dim ? "bg-cream/50" : "bg-cream",
      )}
    >
      <div>
        <p className="font-display text-2xl leading-none text-burgundy">
          {formatSlotTime(a.startsAt, timeZone)}
        </p>
        <p className="label-mono mt-2 text-muted">
          to {formatSlotTime(a.endsAt, timeZone)}
        </p>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h4 className={cn("display-md", dim && "text-muted line-through")}>
            {a.customerName || "Deleted customer"}
          </h4>
          <p className="font-display text-xl to-burgundy">
            {formatCurrency(a.priceMinor, { currency: currency })}
          </p>
        </div>
        <p className="text-espresso">
          {a.serviceName}{" "}
          <span className="text-muted">with {a.barberName}</span>
        </p>
        <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted">
          {a.customerPhone ? (
            <a
              href={`tel:${a.customerPhone.replace(/[^\d+]/g, "")}`}
              className="underline underline-offset-4 hover:text-espresso"
            >
              {a.customerPhone}
            </a>
          ) : null}

          {a.customerEmail ? (
            <span className="break-all">{a.customerEmail}</span>
          ) : null}
        </p>
        {a.notes ? <p className="mt-2 text-sm text-muted">{a.notes}</p> : null}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <AppointmentStatusBadge status={a.status} />
        </div>

        {confirming ? (
          <Reveal className="mt-4 border border-burgundy p-4 rounded-lg">
            <p className="text-espresso">
              Cancel {a.customerName || "this"} booking at{" "}
              {formatSlotTime(a.startsAt, timeZone)}? The time opens up for
              other customers.
            </p>
            <div className="mt-3 flex flex-wrap gap-3">
              <Button
                autoFocus
                onClick={() => setConfirming(null)}
                variant="secondary"
                disabled={setStatus.isPending}
              >
                Keep booking
              </Button>
              <Button
                disabled={setStatus.isPending}
                onClick={() => run(confirming.status, "Booking cancelled.")}
              >
                {setStatus.isPending && (
                  <Loader size={14} className="animate-spin" />
                )}
                {setStatus.isPending ? "Cancelling..." : "Yes, cancel it"}
              </Button>
            </div>
          </Reveal>
        ) : actions.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
            {actions.map((action) => {
              const isLoading = pendingStatus === action.status;

              return (
                <button
                  key={action.status}
                  type="button"
                  disabled={pendingStatus !== null}
                  onClick={() =>
                    action.confirm
                      ? setConfirming(action)
                      : run(
                          action.status,
                          `Booking updated to ${action.status}.`,
                        )
                  }
                  className={cn(
                    "inline-flex items-center gap-2 text-sm rounded-full px-3 py-2",
                    "transition duration-200",
                    "disabled:pointer-events-none disabled:opacity-50",
                    statusStyles[action.status],
                  )}
                >
                  {isLoading && <Loader size={14} className="animate-spin" />}
                  {isLoading ? "Updating..." : action.label}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </li>
  );
};

export default AppointmentRow;
