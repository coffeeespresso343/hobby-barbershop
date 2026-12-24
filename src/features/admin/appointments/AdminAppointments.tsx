import {
  addDays,
  formatDayHeading,
  formatLongDate,
  ymdInZone,
  zoneLabel,
} from "@/features/booking/time";
import { PanelHeader } from "../AdminUi";
import { useShopInfo } from "@/features/shop/querys";
import { Button } from "@/components/ui/Button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TextField } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/Control";
import {
  filterAppointments,
  groupByDay,
  rangeFor,
  summarize,
  type Span,
  type StatusFilter,
} from "./helpers";
import { useState } from "react";
import { useAdminAppointments } from "./queries";
import { formatCurrency } from "@/lib/format";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import AppointmentRow from "./AppointmentRow";
import { useAdminBarbers } from "../catalog/queries";

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "no_show", label: "No-show" },
  { value: "cancelled", label: "Cancelled" },
];

const AdminAppointments = () => {
  const shop = useShopInfo();
  const today = ymdInZone(shop.timezone);
  const [picked, setPicked] = useState<string | null>(null);
  const [span, setSpan] = useState<Span>(1);
  const [barberId, setBarberId] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("all");

  const date = picked ?? today;
  const { from, to } = rangeFor(date, span, shop.timezone);
  const { data, isPending, isError, refetch } = useAdminAppointments(from, to);

  const visible = data ? filterAppointments(data, barberId, status) : [];
  const summary = summarize(visible);
  const groups = groupByDay(visible, shop.timezone);

  const heading =
    span === 1
      ? formatLongDate(date)
      : `${formatDayHeading(date)} to ${formatDayHeading(addDays(date, 6))}`;

  const barbers = useAdminBarbers();

  return (
    <div className="space-y-8">
      <PanelHeader
        title="Appointments"
        intro={`Every booking accross all barbers. Times are shop time (${zoneLabel(shop.timezone)})`}
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        {/* Calendar */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex items-end gap-1">
            <Button
              variant="light"
              className="shrink-0 px-3"
              aria-label="Previous"
              onClick={() => setPicked(addDays(date, -span))}
            >
              <ChevronLeft size={20} />
            </Button>
            <div className="min-w-0 flex-1 sm:w-44 sm:flex-none">
              <TextField
                label="Date"
                type="date"
                value={date}
                onChange={(e) => e.target.value && setPicked(e.target.value)}
                className="w-full border-none bg-beige!"
              />
            </div>
            <Button
              variant="light"
              className="shrink-0 px-3"
              aria-label="Next"
              onClick={() => setPicked(addDays(date, span))}
            >
              <ChevronRight size={20} />
            </Button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Show"
              className="flex rounded-lg bg-beige p-1"
            >
              {([1, 7] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={span === n}
                  onClick={() => setSpan(n)}
                  className={`rounded-md px-4 py-1.5 text-sm ${
                    span === n ? "bg-white font-medium shadow-sm" : "text-muted"
                  }`}
                >
                  {n === 1 ? "Day" : "Week"}
                </button>
              ))}
            </div>
            <Button
              variant="light"
              disabled={date === today}
              onClick={() => setPicked(null)}
            >
              Today
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 gap-3 lg:w-96">
          <SelectField
            label="Barbers"
            value={barberId}
            onChange={(e) => setBarberId(e.target.value)}
          >
            <option value="all">All barbers</option>
            {(barbers.data ?? []).map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
                {b.isActive ? "" : " (hidden)"}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as StatusFilter)}
          >
            {STATUS_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </SelectField>
        </div>
      </div>

      <section>
        <h3 id="appointments-heading" className="display-md">
          {heading}
        </h3>
        {data ? (
          <p className="mt-2 text-muted">
            {summary.active} booked
            {summary.confirmed
              ? `, ${summary.confirmed} still to come or to
            update`
              : ""}
            {summary.completed ? `, ${summary.completed} completed` : ""}
            {summary.missed ? `${summary.missed} no-show` : ""}
            {summary.cancelled ? `, ${summary.cancelled} cancelled` : ""}
            {summary.expectedMinor > 0
              ? `. Value ${formatCurrency(summary.expectedMinor, { currency: shop.currency })}.`
              : "."}
          </p>
        ) : null}

        <div className="mt-6">
          {isPending ? <LoadingRows rows={3} /> : null}
          {isError ? (
            <ErrorNotice what="appointments" onRetry={() => void refetch()} />
          ) : null}
          {data && visible.length === 0 ? (
            <EmptyNotice>
              {data.length === 0
                ? "No bookings in this period."
                : "No bookings in these filters."}
            </EmptyNotice>
          ) : null}

          {groups.map((group) => (
            <div key={group.date} className="mb-8">
              {span === 7 ? <h4>{formatDayHeading(group.date)}</h4> : null}
              <ul className="space-y-3">
                {group.items.map((a) => (
                  <AppointmentRow
                    key={a.id}
                    appointment={a}
                    timeZone={shop.timezone}
                    currency={shop.currency}
                  />
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminAppointments;
