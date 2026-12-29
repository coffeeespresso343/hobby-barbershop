import { useMemo, useState } from "react";
import { PanelHeader } from "../AdminUi";
import StatCard from "@/components/ui/StatCard";
import {
  busiestWeekday,
  describeChange,
  describeRateChange,
  formatPercent,
  groupServices,
  lostRate,
  RANGE_PRESETS,
  rangeForPreset,
  weekdayBars,
} from "./model";
import { useShopInfo } from "@/features/shop/querys";
import { useAdminAnalytics } from "./queries";
import { formatCurrency } from "@/lib/format";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import { ServiceDonut, WeekdayBars } from "./charts";
import { cn } from "@/lib/cn";
import WalkInIncome from "./WalkInIncome";

function ChartCard({
  title,
  summary,
  children,
}: {
  title: string;
  summary?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className="min-w-0 rounded-2xl border border-line bg-cream p-5 md:p-6"
    >
      <h3 className="display-md">{title}</h3>
      {summary ? <p className="mt-1 text-sm text-muted">{summary}</p> : null}
      <div className="mt-6">{children}</div>
    </section>
  );
}

function DataTable({
  caption,
  head,
  rows,
}: {
  caption: string;
  head: [string, string];
  rows: [string, string][];
}) {
  return (
    <details className="mt-6 text-sm">
      <summary className="label-mono cursor-pointer py-2 text-burgundy">
        View as table
      </summary>
      <table className="mt-2 w-full">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-left">
            <th scope="col" className="label-mono py-2 font-normal text-muted">
              {head[0]}
            </th>
            <th
              scope="col"
              className="label-mono py-2 text-right font-normal text-muted"
            >
              {head[1]}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, value]) => (
            <tr key={name} className="border-b border-line">
              <th scope="row" className="py-2 text-left font-normal">
                {name}
              </th>
              <td className="py-2 text-right tabular-nums">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

export function AdminAnalytics() {
  const shop = useShopInfo();
  const [days, setDays] = useState<number>(30);
  const { from, to } = useMemo(
    () => rangeForPreset(days, shop.timezone),
    [days, shop.timezone],
  );
  const { data, isPending, isError, refetch } = useAdminAnalytics(from, to);

  const slices = useMemo(() => groupServices(data?.byService ?? []), [data]);
  const bars = useMemo(() => weekdayBars(data?.byWeekday ?? []), [data]);
  const busiest = busiestWeekday(bars);
  const comparedWith = `previous ${days} days`;

  return (
    <div className="space-y-6">
      <PanelHeader
        title="Analytics"
        intro={`How the shop is doing over the last ${days} days, counted in shop time and compared with the ${days} days before.`}
        action={
          <div role="group" aria-label="Time range" className="flex">
            {RANGE_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={days === preset}
                onClick={() => setDays(preset)}
                className={cn(
                  "label-mono rounded-full min-h-12 px-4 transition-colors",
                  days === preset
                    ? "bg-burgundy text-cream"
                    : "text-espresso bg-beige/10 hover:bg-beige",
                )}
              >
                {preset} days
              </button>
            ))}
          </div>
        }
      />

      {isPending ? <LoadingRows rows={3} /> : null}
      {isError ? (
        <ErrorNotice what="analytics" onRetry={() => void refetch()} />
      ) : null}

      {data ? (
        <>
          <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Revenue"
              value={formatCurrency(data.current.revenue, {
                currency: shop.currency,
              })}
              detail={
                `${data.current.completed} completed ${data.current.completed === 1 ? "vist" : "visits"}` +
                (data.current.walkInRevenue > 0
                  ? `, ${formatCurrency(data.current.walkInRevenue, { currency: shop.currency })} walk-in`
                  : "")
              }
              change={describeChange(
                data.current.revenue,
                data.previous.revenue,
              )}
              comparedWith={comparedWith}
            />
            <StatCard
              label="Bookings"
              value={String(data.current.bookings)}
              detail="Not counting cancelled"
              change={describeChange(
                data.current.bookings,
                data.previous.bookings,
              )}
              comparedWith={comparedWith}
            />
            <StatCard
              label="New customers"
              value={String(data.current.newCustomers)}
              detail="Created an account"
              change={describeChange(
                data.current.newCustomers,
                data.previous.newCustomers,
              )}
              comparedWith={comparedWith}
            />
            <StatCard
              label="Cancelled or missed"
              value={formatPercent(lostRate(data.current))}
              detail={`${data.current.lost} of ${data.current.total} ${data.current.total === 1 ? "booking" : "bookings"}`}
              change={describeRateChange(data.current, data.previous)}
              goodDirection="down"
              comparedWith={comparedWith}
              badIsGood
            />
          </dl>

          <div className="grid gap-6 sm:grid-cols-2">
            <ChartCard
              title="Bookings by service"
              summary="What customers book most. Cancelled bookings are left out."
            >
              {slices.length === 0 ? (
                <EmptyNotice>No booking in this period.</EmptyNotice>
              ) : (
                <>
                  <ServiceDonut slices={slices} total={data.current.bookings} />
                  <DataTable
                    caption="Bookings by service"
                    head={["Service", "Bookings"]}
                    rows={data.byService.map((s) => [s.name, String(s.count)])}
                  />
                </>
              )}
            </ChartCard>

            <ChartCard
              title="Busiest days"
              summary={
                busiest
                  ? `${busiest.name} is busiest, with ${busiest.count} ${busiest.count === 1 ? "booking" : "bookings"}.`
                  : "Bookings for each day of the week."
              }
            >
              {busiest === null ? (
                <EmptyNotice>No bookings in this period.</EmptyNotice>
              ) : (
                <>
                  <WeekdayBars bars={bars} />
                  <DataTable
                    caption="Bookings by day of the week"
                    head={["Day", "Bookings"]}
                    rows={bars.map((b) => [b.name, String(b.count)])}
                  />
                </>
              )}
            </ChartCard>
          </div>

          <WalkInIncome from={from} to={to} />

          <p className="max-w-3xl text-sm text-muted">
            Revenue counts bookings marked Completed under Appointments, at the
            price when they were booked, plus walk-in income you added above.
            Mark visits as completed there to keep it accurate.
          </p>
        </>
      ) : null}
    </div>
  );
}
