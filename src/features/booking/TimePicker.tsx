import { useAvailableSlots } from "./queries";
import { SlotPicker } from "./SlotPicker";

interface TimePickerProps {
  barberId: string;
  serviceId: string;
  date: string;
  timeZone: string;
  value: string | null;
  onChange: (slot: string) => void;
}

export function TimePicker({
  barberId,
  serviceId,
  date,
  timeZone,
  value,
  onChange,
}: TimePickerProps) {
  const query = useAvailableSlots(barberId, serviceId, date);
  return (
    <SlotPicker
      query={query}
      name="booking-time"
      timeZone={timeZone}
      value={value}
      onChange={onChange}
    />
  );
}
