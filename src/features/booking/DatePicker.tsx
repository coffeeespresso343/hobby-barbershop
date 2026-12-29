import RadioCard from "./RadioCard";
import { buildCalendar, shortWeekDay } from "./time";

interface DatePickerProps {
  today: string;
  windowDays: number;
  /** Weekdays (0 = Sunday) the shop is closed. Those days cannot be picked. */
  closedWeekdays: ReadonlySet<number>;
  /** Single days (YYYY-MM-DD) that cannot be picked: holidays and days off. */
  closedDates?: ReadonlySet<string>;
  /** Radio group name. Give each picker on a page its own. */
  name?: string;
  value: string | null;
  onChange: (date: string) => void;
}

const HEADINGS = [1, 2, 3, 4, 5, 6, 0] as const; // Monday first

export function DatePicker({
  today,
  windowDays,
  closedWeekdays,
  closedDates,
  name = "booking-date",
  value,
  onChange,
}: DatePickerProps) {
  const months = buildCalendar(today, windowDays);

  return (
    <div className="space-y-8">
      {months.map((month) => (
        <div key={month.key}>
          <p className="font-display text-xl font-medium tracking-wide text-espresso uppercase">
            {month.label}
          </p>
          <div
            aria-hidden="true"
            className="label-mono mt-4 grid grid-cols-7 gap-1.5 text-center text-muted"
          >
            {HEADINGS.map((weekday) => (
              <span key={weekday}>{shortWeekDay(weekday).slice(0, 2)}</span>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {Array.from({ length: month.offset }, (_, i) => (
              <span key={`blank-${i}`} aria-hidden="true" />
            ))}
            {month.days.map((day) => {
              const closedWeekday = closedWeekdays.has(day.weekday);
              const dayOff =
                !closedWeekday && (closedDates?.has(day.date) ?? false);
              const closed = closedWeekday || dayOff;
              return (
                <RadioCard
                  key={day.date}
                  name={name}
                  value={day.date}
                  checked={value === day.date}
                  disabled={closed}
                  onSelect={onChange}
                  className="flex aspect-square min-h-11 items-center justify-center"
                >
                  <span className="sr-only">
                    {shortWeekDay(day.weekday)} {day.day} {month.label}
                    {closedWeekday ? ", closed" : dayOff ? ", unavailable" : ""}
                    {day.date === today ? ", today" : ""}
                  </span>
                  <span aria-hidden="true" className="font-display text-lg">
                    {day.day}
                  </span>
                </RadioCard>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
