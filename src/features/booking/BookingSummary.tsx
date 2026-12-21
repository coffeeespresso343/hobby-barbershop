import type { Barber, Service } from "@/types/content";
import type { ReactNode } from "react";
import { addMinutes, formatLongDate, formatSlotTime, zoneLabel } from "./time";
import { formatCurrency } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { TextAreaField } from "@/components/ui/Field";

interface BookingSummaryProps {
  service: Service | null;
  barber: Barber | null;
  date: string | null;
  slot: string | null;
  timeZone: string;
  currency: string;
  notes: string;
  onNotesChange: (notes: string) => void;
  pending: boolean;
  onConfirm: () => void;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6">
      <dt className="label-mono text-muted">{label}</dt>
      <dd className="text-right text-espresso">{children}</dd>
    </div>
  );
}

const NO_CHOSEN = <span className="text-muted">No chosen yet</span>;

const BookingSummary = ({
  service,
  barber,
  date,
  slot,
  timeZone,
  currency,
  notes,
  onNotesChange,
  pending,
  onConfirm,
}: BookingSummaryProps) => {
  const complete =
    service !== null && barber !== null && date !== null && slot !== null;
  return (
    <aside className="border border-line bg-beige p-6 sm:p-8">
      <h2 className="display-md">Your booking</h2>
      <dl className="mt-6 space-y-1">
        <Row label="Service">{service ? service.name : NO_CHOSEN}</Row>
        <Row label="Barber">{barber ? barber.name : NO_CHOSEN}</Row>
        <Row label="Day">{date ? formatLongDate(date) : NO_CHOSEN}</Row>
        <Row label="Time">
          {slot && service ? (
            <>
              {formatSlotTime(slot, timeZone)} to{" "}
              {formatSlotTime(
                addMinutes(slot, service.durationMinutes),
                timeZone,
              )}
              <span className="block text-sm text-muted">
                {service.durationMinutes} min, {zoneLabel(timeZone)}
              </span>
            </>
          ) : (
            NO_CHOSEN
          )}
        </Row>
        <Row label="Price">
          {service ? (
            <span className="font-display text-2xl text-burgundy">
              {formatCurrency(service.price, { currency })}
            </span>
          ) : (
            NO_CHOSEN
          )}
        </Row>
      </dl>

      <div className="mt-6">
        <TextAreaField
          label="Notes for your barber (optional)"
          value={notes}
          maxLength={500}
          onChange={(e) => onNotesChange(e.target.value)}
          hint={`${notes.length}/500. Pay in the shop after you visit.`}
        />
      </div>

      <Button
        type="button"
        size="lg"
        className="mt-6 w-full"
        disabled={!complete || pending}
        onClick={onConfirm}
      >
        {pending ? "Booking..." : "Confirm booking"}
      </Button>
      {!complete ? (
        <p className="mt-3 text-sm text-muted">
          Choose a service, barber, day and time to continue.
        </p>
      ) : null}
    </aside>
  );
};

export default BookingSummary;
