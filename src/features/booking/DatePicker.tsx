import { buildCalendar, shortWeekDay } from "@/features/booking/time";
import RadioCard from "./RadioCard";

interface DatePickerProps {
  today: string;
  windowDays: number;
  closedWeekdays: ReadonlySet<number>;
  value: string | null;
  onChange: (date: string) => void;
}

const HEADINGS = [1, 2, 3, 4, 5, 6, 0] as const;

const DatePicker = ({
  today,
  windowDays,
  closedWeekdays,
  value,
  onChange,
}: DatePickerProps) => {
  const months = buildCalendar(today, windowDays);

  return (
    <div className="space-y-8">
      {months.map((m) => (
        <div key={m.key}>
          <p className="font-display text-xl font-medium tracking-wide text-espresso uppercase">
            {m.label}
          </p>
          <div className="label-mono mt-4 grid grid-cols-7 gap-1.5 text-center text-muted">
            {HEADINGS.map((weekday) => (
              <span key={weekday}>{shortWeekDay(weekday)}</span>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {Array.from({ length: m.offset }, (_, i) => (
              <span key={`blank-${i}`} />
            ))}

            {m.days.map((d) => {
              const closed = closedWeekdays.has(d.weekday);
              return (
                <RadioCard
                  key={d.date}
                  name="booking-date"
                  value={d.date}
                  checked={value === d.date}
                  onSelect={onChange}
                  className="flex aspect-square min-h-11 items-center justify-center"
                >
                  <span className="sr-only">
                    {shortWeekDay(d.weekday)} {d.day} {m.label}
                    {closed ? ", closed" : ""}
                    {d.date === today ? ", today" : ""}
                  </span>
                  <span className="font-display text-lg">{d.day}</span>
                </RadioCard>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default DatePicker;
