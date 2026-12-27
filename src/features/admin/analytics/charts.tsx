import { cn } from "@/lib/cn";
import { formatPercent, type Slice, type WeekdayBar } from "./model";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const SLICE_COLORS = [
  "var(--color-burgundy)",
  "var(--color-gold-deep)",
] as const;
const OTHER_COLOR = "var(--color-chart-other)";

export function sliceColor(index: number, slice: Slice): string {
  return slice.isOther ? OTHER_COLOR : (SLICE_COLORS[index] ?? OTHER_COLOR);
}

interface TipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: unknown }>;
}

function TooltipBox({ title, value }: { title: string; value: string }) {
  return (
    <div className="border border-line bg-cream px-3 py-2 text-sm text-espresso">
      <p className="font-medium">{title}</p>
      <p className="text-muted-strong tabular-nums">{value}</p>
    </div>
  );
}

function DonutTip({ active, payload }: TipProps) {
  const slice = payload?.[0]?.payload as Slice | undefined;
  if (!active || !slice) return null;
  return (
    <TooltipBox
      title={slice.name}
      value={`${slice.count} bookings, ${formatPercent(slice.share)}`}
    />
  );
}

function BarTip({ active, payload }: TipProps) {
  const bar = payload?.[0]?.payload as WeekdayBar | undefined;
  if (!active || !bar) return null;
  return (
    <TooltipBox
      title={bar.name}
      value={`${bar.count} ${bar.count === 1 ? "booking" : "bookings"}`}
    />
  );
}

const SIZE = 208;

export function ServiceDonut({
  slices,
  total,
}: {
  slices: Slice[];
  total: number;
}) {
  return (
    <div className="flex flex-col items-center gap-8 sm:flex-row sm:items-center">
      <div
        role="img"
        aria-label={`Donut chart of ${total} bookings by service. The legend lists every figure.`}
        className="relative shrink-0"
        style={{ width: SIZE, height: SIZE }}
      >
        <PieChart width={SIZE} height={SIZE} accessibilityLayer={false}>
          <Pie
            data={slices}
            dataKey="count"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={66}
            outerRadius={98}
            startAngle={90}
            endAngle={-270}
            stroke="var(--color-cream)"
            strokeWidth={2}
            animationDuration={500}
          >
            {slices.map((slice, index) => (
              <Cell key={slice.name} fill={sliceColor(index, slice)} />
            ))}
          </Pie>
          <Tooltip content={<DonutTip />} />
        </PieChart>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-4xl leading-none text-burgundy tabular-nums">
            {total}
          </span>
          <span className="label-mono mt-1 text-muted">bookings</span>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-3">
        {slices.map((slice, index) => (
          <li
            key={slice.name}
            className="flex items-baseline gap-3 border-b border-line pb-3"
          >
            <span
              aria-hidden="true"
              className="size-3 shrink-0 translate-y-px"
              style={{ backgroundColor: sliceColor(index, slice) }}
            />
            <span className="min-w-0 flex-1 break-words text-espresso">
              {slice.name}
            </span>
            <span className="tabular-nums text-espresso">{slice.count}</span>
            <span className="w-10 text-right tabular-nums text-muted-strong">
              {formatPercent(slice.share)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WeekdayBars({
  bars,
  className,
}: {
  bars: WeekdayBar[];
  className?: string;
}) {
  const total = bars.reduce((sum, bar) => sum + bar.count, 0);
  return (
    <div
      role="img"
      aria-label={`Bar chart of ${total} bookings by day of the week. The table below lists every figure.`}
      className={cn("h-64 w-full", className)}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={bars}
          margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          accessibilityLayer={false}
        >
          <CartesianGrid vertical={false} stroke="var(--color-line)" />
          <XAxis
            dataKey="short"
            tickLine={false}
            axisLine={{ stroke: "var(--color-line)" }}
            tick={{ fill: "var(--color-muted-strong)", fontSize: 12 }}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            width={32}
            tick={{ fill: "var(--color-muted-strong)", fontSize: 12 }}
          />
          <Tooltip
            content={<BarTip />}
            cursor={{ fill: "var(--color-beige)" }}
          />
          <Bar
            dataKey="count"
            fill="var(--color-burgundy)"
            maxBarSize={40}
            animationDuration={500}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
