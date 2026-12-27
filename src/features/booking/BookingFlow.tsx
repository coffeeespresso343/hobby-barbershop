import { SectionLabel } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/cn";
import { useState, type ReactNode } from "react";
import { useBusinessHours, useService, useShopSettings } from "../shop/querys";
import { formatCurrency } from "@/lib/format";
import { useSearchParams } from "react-router-dom";
import RadioCard from "@/features/booking/RadioCard";
import DatePicker from "@/features/booking/DatePicker";
import { useBarbers, useBookAppointment } from "./queries";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import { ymdInZone, zoneLabel } from "./time";
import TimePicker from "@/features/booking/TimePicker";
import BookingSummary from "./BookingSummary";
import type { ConfirmedBooking } from "./BookingConfirmed";
import BookingConfirmed from "./BookingConfirmed";
import { bookingErrorCode, bookingErrorMessage } from "./errors";
import Reveal from "@/components/ui/Reveal";
import { useToast } from "@/components/toast/toastContext";
import BarberCard from "./BarberCard";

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
  const [date, setDate] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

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
          // toast later 'Your booking is comfirmed.
          toast.success("Your booking is confirmed.");
        },
        onError: (error) => {
          const code = bookingErrorCode(error);
          // toste later (bookingErrorMessage(code))
          toast.error(bookingErrorMessage(code));

          // The chosen time is gone, so make the customer pick again.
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
                className="p-5 pr-10"
              >
                <span className="flex items-baseline justify-between gap-4">
                  <span className="display-md">{s.name}</span>
                  <span className="font-display text-xl text-burgundy">
                    {formatCurrency(s.price)}
                  </span>
                </span>
                <span className="mt-1 block text-muted">{s.description}</span>
                <span className="label-mono block mt-2 text-muted">
                  {s.durationMinutes} min
                </span>
              </RadioCard>
            ))}
          </div>
        </Step>

        <Step index="02" title="Choose your barber" disabled={!service}>
          <div className="grid gap-3 sm:grid-cols-2">
            {barberList.map((b, i) => (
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
                <BarberCard
                  name={b.name}
                  photoUrl={b.photoUrl}
                  isOwner={i === 0}
                  bio={b.bio}
                />
              </RadioCard>
            ))}
          </div>
        </Step>
        <Step
          index="03"
          title="Pick a day"
          disabled={!service || !barber}
          hint="Days the shop is closed cannot be chosen."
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
