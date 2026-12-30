import { SectionLabel } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/cn";
import { useState, type ReactNode } from "react";
import { useBusinessHours, useService, useShopSettings } from "../shop/querys";
import { formatCurrency } from "@/lib/format";
import { useSearchParams } from "react-router-dom";
import RadioCard from "@/features/booking/RadioCard";
import { useBarbers, useBookAppointment, useClosedDates } from "./queries";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import { ymdInZone, zoneLabel } from "./time";
import BookingSummary from "./BookingSummary";
import type { ConfirmedBooking } from "./BookingConfirmed";
import BookingConfirmed from "./BookingConfirmed";
import { bookingErrorCode, bookingErrorMessage } from "./errors";
import Reveal from "@/components/ui/Reveal";
import { useToast } from "@/components/toast/toastContext";
import BarberCard from "./BarberCard";
import { DatePicker } from "./DatePicker";
import { TimePicker } from "./TimePicker";

const NO_DATES: ReadonlySet<string> = new Set();

interface StepProps {
  index: string;
  title: string;
  hint?: string;
  disabled?: boolean;
  children: ReactNode;
}

function Step({ index, title, hint, disabled = false, children }: StepProps) {
  return (
    <fieldset
      disabled={disabled}
      className={cn(
        "min-w-0 border-t border-line pt-8 pb-10 transition-opacity duration-300",
        disabled && "opacity-50",
      )}
    >
      <legend className="mb-6 p-0">
        <SectionLabel index={index}>{title}</SectionLabel>
      </legend>
      {hint && <p className="-mt-4 mb-6 text-sm text-muted">{hint}</p>}
      {children}
    </fieldset>
  );
}

const BookingFlow = () => {
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const services = useService();
  const barbers = useBarbers();
  const hours = useBusinessHours();
  const book = useBookAppointment();
  const settings = useShopSettings();

  const [serviceId, setServiceId] = useState<string | null>(
    searchParams.get("service"),
  );
  const [slot, setSlot] = useState<string | null>(null);
  const [barberId, setBarberId] = useState<string | null>(null);

  const [notes, setNotes] = useState("");
  const [pickedDate, setDate] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);
  const barberForDays =
    barberId ??
    (barbers.data?.length === 1 ? (barbers.data[0]?.id ?? null) : null);
  const closed = useClosedDates(barberForDays);

  const queries = [settings, hours, services, barbers];
  if (queries.some((q) => q.isPending)) return <LoadingRows rows={4} />;
  if (queries.some((q) => q.isError)) {
    return (
      <ErrorNotice
        what="booking details"
        onRetry={() => queries.forEach((q) => void q.refetch())}
      />
    );
  }

  const shop = settings.data;
  const serviceList = services.data ?? [];
  const barberList = barbers.data ?? [];

  if (
    !shop ||
    !hours.data ||
    serviceList.length === 0 ||
    barberList.length === 0
  ) {
    return (
      <EmptyNotice>
        Online booking is not available yet. Please call the shop to book.
      </EmptyNotice>
    );
  }

  const { timezone, currency } = shop;
  const service = serviceList.find((s) => s.id === serviceId) ?? null;
  const barber =
    barberList.find((b) => b.id === barberId) ??
    (barberList.length === 1 ? (barberList[0] ?? null) : null);

  const closedDates = closed.data ?? NO_DATES;
  const date = pickedDate && !closedDates.has(pickedDate) ? pickedDate : null;

  const openWeekdays = new Set(
    hours.data?.filter((h) => !h.isClosed).map((h) => h.weekday),
  );
  const closedWeekdays = new Set(
    [0, 1, 2, 3, 4, 5, 6].filter((d) => !openWeekdays.has(d)),
  );
  const today = ymdInZone(timezone);

  if (confirmed) {
    return (
      <Reveal>
        <BookingConfirmed
          booking={confirmed}
          timeZone={timezone}
          currency={currency}
          onBookAnother={() => {
            setConfirmed(null);
            setServiceId(null);
            setBarberId(null);
            setDate(null);
            setSlot(null);
            setNotes("");
          }}
        />
      </Reveal>
    );
  }

  const onConfirm = () => {
    if (!service || !barber || !date || !slot) return;
    book.mutate(
      {
        barberId: barber.id,
        serviceId: service.id,
        startsAt: slot,
        notes: notes.trim(),
      },
      {
        onSuccess: () => {
          setConfirmed({ service, barber, date, slot });
          toast.success("Your booking is confirmed.");
          window.scrollTo({ top: 24 });
        },
        onError: (error) => {
          const code = bookingErrorCode(error);
          toast.error(bookingErrorMessage(code));

          if (code === "slot_unavailable" || code === "customer_overlap")
            setSlot(null);
        },
      },
    );
  };

  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-7">
        <Step index="01" title="Choose a service">
          <div className="grid gap-3">
            {serviceList.map((s) => (
              <RadioCard
                key={s.id}
                name="booking-service"
                value={s.id}
                checked={service?.id === s.id}
                onSelect={(id) => {
                  setServiceId(id);
                  setSlot(null);
                }}
                className="p-0 overflow-hidden"
              >
                <span className="block p-5 pr-12">
                  <span className="display-md block">{s.name}</span>
                  <span className="mt-1.5 block text-sm text-muted leading-relaxed">
                    {s.description}
                  </span>
                </span>

                <span className="flex items-center justify-between border-t border-muted/15 bg-muted/5 px-5 py-3 pr-12">
                  <span className="label-mono text-xs uppercase tracking-wider text-muted">
                    Duration:{" "}
                    <span className="text-foreground">
                      {s.durationMinutes} min
                    </span>
                  </span>
                  <span className="font-display text-xl text-burgundy leading-none">
                    {formatCurrency(s.price)}
                  </span>
                </span>
              </RadioCard>
            ))}
          </div>
        </Step>

        <Step index="02" title="Choose your barber" disabled={!service}>
          <div className="grid gap-3 sm:grid-cols-2">
            {barberList.map((b) => (
              <RadioCard
                key={b.id}
                name="booking-barber"
                value={b.id}
                checked={barber?.id === b.id}
                onSelect={(id) => {
                  setBarberId(id);
                  setSlot(null);
                }}
                className="p-5 pr-10"
              >
                <BarberCard barber={b} />
              </RadioCard>
            ))}
          </div>
        </Step>
        <Step
          index="03"
          title="Pick a day"
          disabled={!service || !barber}
          hint="Days the shop is closed, or your barber is off, cannot be chosen."
        >
          <DatePicker
            today={today}
            windowDays={shop?.bookingWindowDays}
            closedWeekdays={closedWeekdays}
            value={date}
            onChange={(d) => {
              setDate(d);
              setSlot(null);
            }}
            closedDates={closedDates}
          />
        </Step>
        <Step
          index="04"
          title="Pick a time"
          disabled={!service || !barber || !date}
          hint={`Times are in shop time (${zoneLabel(timezone)})`}
        >
          {service && barber && date ? (
            <TimePicker
              barberId={barber.id}
              serviceId={service.id}
              date={date}
              timeZone={timezone}
              value={slot}
              onChange={setSlot}
            />
          ) : (
            <p className="text-muted">Choose a day first.</p>
          )}
        </Step>
      </div>

      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-18">
          <BookingSummary
            service={service}
            barber={barber}
            date={date}
            slot={slot}
            timeZone={timezone}
            currency={currency}
            notes={notes}
            onNotesChange={setNotes}
            pending={book.isPending}
            onConfirm={onConfirm}
          />
        </div>
      </div>
    </div>
  );
};

export default BookingFlow;
