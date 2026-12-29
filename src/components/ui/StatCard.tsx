import { cn } from "@/lib/cn";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

export type StatDirection = "up" | "down" | "flat" | "none";

interface StatCardProps {
  label: string;
  value: string;
  change?: { direction: StatDirection; text: string };
  goodDirection?: "up" | "down";
  comparedWith?: string;
  detail?: string;
  badIsGood?: boolean;
}

const getChangeColor = (direction: StatDirection, badIsGood?: boolean) => {
  if (direction === "flat" || direction === "none") return "text-muted";

  const isPositive = badIsGood ? direction === "down" : direction === "up";

  return isPositive ? "text-emerald-800" : "text-red-800";
};

const StatCard = ({
  label,
  value,
  change,
  goodDirection = "up",
  comparedWith,
  detail,
  badIsGood,
}: StatCardProps) => {
  const Icon =
    change?.direction === "up"
      ? ArrowUpRight
      : change?.direction === "down"
        ? ArrowDownRight
        : Minus;

  const favourable =
    change &&
    (change.direction === "up" || change.direction === "down") &&
    change.direction === goodDirection;

  const unfavourable =
    change &&
    (change.direction === "up" || change.direction === "down") &&
    change.direction !== goodDirection;

  return (
    <div className="bg-cream rounded-2xl border border-line p-5 md:p-6">
      <dt className="label-mono text-muted">{label}</dt>
      <dd className="mt-3">
        <span className="block font-display text-4xl leading-none tracking-wide text-burgundy tabular-nums">
          {value}
        </span>
        {detail ? (
          <span className="mt-2 block text-sm text-muted">{detail}</span>
        ) : null}
        {change ? (
          <span
            className={cn(
              "mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm",
              favourable
                ? "text-burgundy"
                : unfavourable
                  ? "font-medium text-espresso"
                  : "text-muted",
            )}
          >
            <Icon
              aria-hidden="true"
              className={cn(
                "size-4 shrink-0",

                getChangeColor(change.direction, badIsGood),
              )}
            />
            <span
              className={cn(
                "tabular-nums",
                getChangeColor(change.direction, badIsGood),
              )}
            >
              {change.text}
            </span>
            {comparedWith && change.direction !== "none" ? (
              <span className="text-muted">vs {comparedWith}</span>
            ) : null}
          </span>
        ) : null}
      </dd>
    </div>
  );
};

export default StatCard;
