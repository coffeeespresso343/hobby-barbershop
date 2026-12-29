import { cn } from "@/lib/cn";
import {
  formatLongDate,
  formatShortMonth,
  formatSlotTime,
  ymdInZone,
} from "../booking/time";
import type { Appointment } from "./types";
import { formatCurrency } from "@/lib/format";
import {
  cancelErrorMessage,
  displayStatus,
  formatLeadTime,
  relativeDayLabel,
} from "./helpers";
import { CalendarClock, CalendarPlus, Loader } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/toast/toastContext";
import { useCancelAppointment } from "./queries";
import { useState } from "react";
import Reveal from "@/components/ui/Reveal";
import { buildIcs, downloadTextFile } from "./ics";
import { AppointmentStatusBadge } from "@/components/ui/Badge";
import { ReschedulePanel } from "./ReschedulePanel";

interface Props {
  appointment: Appointment;
  upcoming: boolean;
  timeZone: string;
  currency: string;
  cancelCutoffMinutes: number;
  shopName: string;
  shopLocation: string;
}
const AppointmentCard = ({
  appointment,
  upcoming,
  timeZone,
  currency,
  cancelCutoffMinutes,
  shopName,
  shopLocation,
}: Props) => {
  const toast = useToast();
  const cancel = useCancelAppointment();
  const [confirming, setConfirming] = useState(false);
  const [moving, setMoving] = useState(false);

  const {
    id,
    startsAt,
    endsAt,
    serviceName,
    barberName,
    price,
    notes,
    canCancel,
    canReschedule,
  } = appointment;
  const date = ymdInZone(timeZone, new Date(startsAt));
  const when = `${formatSlotTime(startsAt, timeZone)} to ${formatSlotTime(endsAt, timeZone)}`;
  const status = displayStatus(appointment);
  const soon = upcoming ? relativeDayLabel(startsAt, timeZone) : "";

  const addToCalendar = () => {
    const isc = buildIcs({
      uid: id,
      startsAt,
      endsAt,
      summary: `${serviceName} at ${shopName}`,
      description: `${serviceName} with ${barberName}.${notes ? `\nNote: ${notes}` : ""}`,
      location: shopLocation,
    });
    downloadTextFile(
      "hobby-barbershop-booking.ics",
      isc,
      "text/calendar;charset=utf-8",
    );
  };

  const onCancel = () => {
    cancel.mutate(id, {
      onSuccess: () => toast.success("Your booking is cancelled."),
      onError: (error) => {
        toast.error(cancelErrorMessage(error));
        setConfirming(false);
      },
    });
  };

  return (
    <li
      className={cn(
        "grid grid-cols-[auto_1fr] rounded-2xl gap-x-5 border  border-line p-5",
        upcoming ? "bg-cream" : "bg-cream/60",
      )}
    >
      <div
        className={cn(
          "flex flex-col size-16 rounded-xl items-center justify-center",
          upcoming ? "bg-burgundy text-cream" : "bg-beige text-espresso",
        )}
      >
        <span className="font-display text-2xl leading-none">
          {Number(date.slice(8, 10))}
        </span>
        <span className="label-mono mt-1">{formatShortMonth(date)}</span>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3
            className={cn(
              "display-md",
              status.tone === "muted" && "text-muted line-through",
            )}
          >
            {serviceName}
          </h3>
          <p className="font-display text-xl text-burgundy">
            {formatCurrency(price, { currency })}
          </p>
        </div>
        <p className="mt-1 text-espresso">{formatLongDate(date)}</p>
        <p className="text-espresso">{when}</p>
        <p className="text-muted">with {barberName}</p>
        {notes ? (
          <p className="mt-2 text-sm text-muted">Note: {notes}</p>
        ) : null}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <AppointmentStatusBadge status={appointment.status} />
          {soon ? <span className="label-mono text-muted">{soon}</span> : null}
        </div>

        {upcoming && !confirming && !moving ? (
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <button
              type="button"
              onClick={addToCalendar}
              className="label-mono inline-flex items-center gap-2 py-2 text-burgundy transition hover:text-espresso active:-translate-y-0.5"
            >
              <CalendarPlus className="size-4" /> Add to calendar
            </button>
            {canReschedule ? (
              <button
                type="button"
                onClick={() => setMoving(true)}
                className="label-mono inline-flex items-center gap-2 py-2 text-burgundy hover:text-espresso"
              >
                <CalendarClock aria-hidden="true" className="size-4" />
                Change time
              </button>
            ) : null}
            {canCancel ? (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                disabled={cancel.isPending}
                className="label-mono py-2 text-muted underline underline-offset-4 hover:text-espresso transition active:-translate-y-0.5"
              >
                Cancel booking
              </button>
            ) : null}
          </div>
        ) : null}

        {upcoming && !canCancel && !canReschedule && !confirming && !moving ? (
          <p className="mt-2 text-sm text-muted">
            Online changes close {formatLeadTime(cancelCutoffMinutes)} before
            the start. To change or cancel this booking, please call the shop.
          </p>
        ) : null}

        {upcoming && moving ? (
          <ReschedulePanel
            appointment={appointment}
            onClose={() => setMoving(false)}
          />
        ) : null}

        {upcoming && confirming ? (
          <Reveal>
            <div className="mt-4 rounded-xl bg-burgundy/10 border-burgundy/20 p-4">
              <p className="text-espresso">
                Cancel {serviceName} on {formatLongDate(date)} at{" "}
                {formatSlotTime(startsAt, timeZone)}?
              </p>

              <div className="mt-3 flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  autoFocus
                  onClick={() => setConfirming(false)}
                >
                  Keep booking
                </Button>
                <Button onClick={onCancel} disabled={cancel.isPending}>
                  {cancel.isPending ? (
                    <>
                      <Loader size={16} className="animate-spin" />
                      Canceling...
                    </>
                  ) : (
                    "Yes, cancel it"
                  )}
                </Button>
              </div>
            </div>
          </Reveal>
        ) : null}
      </div>
    </li>
  );
};

export default AppointmentCard;
