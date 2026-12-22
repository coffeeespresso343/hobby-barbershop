import { useAvailableSlots } from "@/features/booking/queries";
import {
  EmptyNotice,
  ErrorNotice,
  SkeletonBlock,
} from "../../components/ui/AsyncState";
import RadioCard from "./RadioCard";
import { formatLongDate, formatSlotTime } from "@/features/booking/time";

interface TimePickerProps {
  barberId: string;
  serviceId: string;
  date: string;
  timeZone: string;
  value: string | null;
  onChange: (slot: string) => void;
}

const TimePicker = ({
  barberId,
  serviceId,
  date,
  timeZone,
  value,
  onChange,
}: TimePickerProps) => {
  const { data, isPending, isError, refetch } = useAvailableSlots(
    barberId,
    serviceId,
    date,
  );

  if (isPending) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        <span className="sr-only">Loading available times</span>
        {Array.from({ length: 8 }, (_, i) => (
          <SkeletonBlock key={i} className="h-12 rounded-lg" />
        ))}
      </div>
    );
  }
  if (isError)
    return (
      <ErrorNotice what="available times" onRetry={() => void refetch()} />
    );

  if (data?.length === 0) {
    return (
      <EmptyNotice>
        No times left on this day. Please try another day or barbar.
      </EmptyNotice>
    );
  }
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
      {data.map((slot) => (
        <RadioCard
          key={slot}
          name="booking-time"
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
};

export default TimePicker;
