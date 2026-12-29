import type { UseQueryResult } from "@tanstack/react-query";
import {
  EmptyNotice,
  ErrorNotice,
  SkeletonBlock,
} from "@/components/ui/AsyncState";
import { formatSlotTime } from "./time";
import RadioCard from "./RadioCard";

interface SlotPickerProps {
  /** Any query that resolves to ISO start times. */
  query: Pick<
    UseQueryResult<string[]>,
    "data" | "isPending" | "isError" | "refetch"
  >;
  /** Radio group name. Give each picker on a page its own. */
  name: string;
  timeZone: string;
  value: string | null;
  onChange: (slot: string) => void;
  /** A start time to leave out, for example the time a booking already has. */
  hide?: string;
}

/** The loading, error, empty and loaded states of a list of start times. */
export function SlotPicker({
  query,
  name,
  timeZone,
  value,
  onChange,
  hide,
}: SlotPickerProps) {
  const { data, isPending, isError, refetch } = query;

  if (isPending) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="grid grid-cols-3 gap-2 sm:grid-cols-4"
      >
        <span className="sr-only">Loading available times</span>
        {Array.from({ length: 8 }, (_, i) => (
          <SkeletonBlock key={i} className="h-12" />
        ))}
      </div>
    );
  }
  if (isError) {
    return (
      <ErrorNotice what="available times" onRetry={() => void refetch()} />
    );
  }

  const all = data ?? [];
  const slots = hide ? all.filter((slot) => slot !== hide) : all;
  if (slots.length === 0) {
    return (
      <EmptyNotice>
        No times left on this day. Please try another day or barber.
      </EmptyNotice>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {slots.map((slot) => (
        <RadioCard
          key={slot}
          name={name}
          value={slot}
          checked={value === slot}
          onSelect={onChange}
          className="flex min-h-12 items-center justify-center px-2 text-center"
        >
          <span className="label-mono text-espresso">
            {formatSlotTime(slot, timeZone)}
          </span>
        </RadioCard>
      ))}
    </div>
  );
}
