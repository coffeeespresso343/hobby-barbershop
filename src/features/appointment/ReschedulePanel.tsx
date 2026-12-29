import { useId, useState } from "react";
import { useToast } from "@/components/toast/toastContext";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/features/booking/DatePicker";
import { useClosedDates } from "@/features/booking/queries";
import { SlotPicker } from "@/features/booking/SlotPicker";
import {
  formatLongDate,
  formatSlotTime,
  ymdInZone,
  zoneLabel,
} from "@/features/booking/time";
import { rescheduleErrorMessage } from "./helpers";
import { useRescheduleAppointment, useRescheduleSlots } from "./queries";
import type { Appointment } from "./types";
import { useBusinessHours, useShopInfo } from "../shop/querys";

/**
 * Inline panel to move a booking. Barber, service, length and price stay as
 * booked. The database checks the new time again, so nothing here is trusted.
 */
export function ReschedulePanel({
  appointment,
  onClose,
}: {
  appointment: Appointment;
  onClose: () => void;
}) {
  const toast = useToast();
  const shop = useShopInfo();
  const hours = useBusinessHours();
  const closed = useClosedDates(appointment.barberId);
  const move = useRescheduleAppointment();
  const groupId = useId();

  const [pickedDate, setDate] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);

  const closedDates = closed.data ?? new Set<string>();
  const date = pickedDate && !closedDates.has(pickedDate) ? pickedDate : null;
  const slots = useRescheduleSlots(appointment.id, date);

  const openWeekdays = new Set(
    (hours.data ?? []).filter((h) => !h.isClosed).map((h) => h.weekday),
  );
  const closedWeekdays = new Set(
    [0, 1, 2, 3, 4, 5, 6].filter((d) => !openWeekdays.has(d)),
  );

  const onMove = () => {
    if (!date || !slot) return;
    move.mutate(
      { appointmentId: appointment.id, startsAt: slot },
      {
        onSuccess: () => {
          toast.success(
            `Your booking is moved to ${formatLongDate(date)} at ${formatSlotTime(slot, shop.timezone)}.`,
          );
          onClose();
        },
        onError: (error) => {
          toast.error(rescheduleErrorMessage(error));
          const text =
            error instanceof Error ? error.message : JSON.stringify(error);
          if (/slot_unavailable|customer_overlap|same_time/.test(text))
            setSlot(null);
          if (/cannot_reschedule/.test(text)) onClose();
        },
      },
    );
  };

  return (
    <div
      role="group"
      aria-label="Choose a new time"
      className="mt-4 border border-burgundy p-4 sm:p-5"
    >
      <h4 className="font-display text-xl tracking-wide uppercase">
        Choose a new time
      </h4>
      <p className="mt-1 text-sm text-muted">
        Same barber, same service, same price. Times are in shop time (
        {zoneLabel(shop.timezone)}).
      </p>

      <div className="mt-5 max-h-80 overflow-y-auto pr-1">
        <DatePicker
          name={`${groupId}-date`}
          today={ymdInZone(shop.timezone)}
          windowDays={shop.bookingWindowDays}
          closedWeekdays={closedWeekdays}
          closedDates={closedDates}
          value={date}
          onChange={(d) => {
            setDate(d);
            setSlot(null);
          }}
        />
      </div>

      <div className="mt-6">
        {date ? (
          <SlotPicker
            query={slots}
            name={`${groupId}-time`}
            timeZone={shop.timezone}
            value={slot}
            onChange={setSlot}
            hide={appointment.startsAt}
          />
        ) : (
          <p className="text-muted">Choose a day first.</p>
        )}
      </div>

      {date && slot ? (
        <p className="mt-5 text-espresso">
          Move to {formatLongDate(date)} at{" "}
          {formatSlotTime(slot, shop.timezone)}.
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap gap-3">
        <Button
          variant="secondary"
          autoFocus
          onClick={onClose}
          disabled={move.isPending}
        >
          Keep current time
        </Button>
        <Button onClick={onMove} disabled={!date || !slot || move.isPending}>
          {move.isPending ? "Moving…" : "Move booking"}
        </Button>
      </div>
    </div>
  );
}
