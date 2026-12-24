import { Button, ButtonLink } from "@/components/ui/Button";
import type { Barber, Service } from "@/types/content";
import { Check } from "lucide-react";
import { addMinutes, formatLongDate, formatSlotTime } from "./time";
import { formatCurrency } from "@/lib/format";
import kpaylogo from "@/assets/kpay-logo.webp";

export interface ConfirmedBooking {
  service: Service;
  barber: Barber;
  date: string;
  slot: string;
}

interface BookingConfirmedProps {
  booking: ConfirmedBooking;
  timeZone: string;
  currency: string;
  onBookAnother: () => void;
}

const BookingConfirmed = ({
  booking,
  timeZone,
  currency,
  onBookAnother,
}: BookingConfirmedProps) => {
  const { service, barber, date, slot } = booking;
  return (
    <section className="mx-auto max-w-2xl rounded-2xl border border-line bg-beige p-8 sm:p-12">
      <div className="flex justify-center">
        <span className="inline-flex size-12 rounded-xl items-center justify-center bg-burgundy text-cream">
          <Check size={32} />
        </span>
      </div>

      <h2 className="display-lg mt-6">You are booked</h2>
      <p className="mt-4 text-muted">
        {service.name} with barber {barber.name}. See you then.
      </p>

      <dl className="mt-8 border-t border-line">
        <div className="flex justify-between gap-6 border-b border-line py-3">
          <dt className="label-mono text-muted">When</dt>
          <dd className="text-right">
            {formatLongDate(date)}
            <span className="block">
              {formatSlotTime(slot, timeZone)} to{" "}
              {formatSlotTime(
                addMinutes(slot, service.durationMinutes),
                timeZone,
              )}
            </span>
            {/* <span className="block text-sm text-muted">
              {zoneLabel(timeZone)}
            </span> */}
          </dd>
        </div>
        <div className="flex justify-between gap-6 border-b border-line py-3">
          <dt className="label-mono text-muted">Price</dt>
          <dd className="font-display text-2xl text-burgundy">
            {formatCurrency(service.price, { currency })}
          </dd>
        </div>
        <div className="flex justify-between gap-6 border-b border-line py-3">
          <dt className="label-mono text-muted">Pay</dt>
          <dd className="flex items-center gap-2">
            <span className="inline-flex size-9 text-xs text-muted items-center justify-center rounded-sm bg-cream/60">
              Cash
            </span>
            <img src={kpaylogo} alt="Kbzpay-logo" className="size-10" />
          </dd>
        </div>
      </dl>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink to="/dashboard" className="w-full">
          View my appointment
        </ButtonLink>
        <Button onClick={onBookAnother} variant="secondary" className="w-full">
          Book another
        </Button>
      </div>
    </section>
  );
};

export default BookingConfirmed;
