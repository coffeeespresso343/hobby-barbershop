import {
  applyToOpenDays,
  validateHours,
  WEEK_ORDER,
  WEEKDAY_NAMES,
  type HoursRow,
} from "./helpers";
import { useToast } from "@/components/toast/toastContext";
import { useSaveHours } from "./queries";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { Loader } from "lucide-react";
import { saveErrorMessage } from "../shared";

const HourEditor = ({ initial }: { initial: HoursRow[] }) => {
  const toast = useToast();
  const save = useSaveHours();
  const [rows, setRows] = useState(initial);
  const [showErrors, setShowErrors] = useState(false);
  const errors = validateHours(rows);

  const change = (weekday: number, patch: Partial<HoursRow>) =>
    setRows((curr) =>
      curr.map((r) => (r.weekday === weekday ? { ...r, ...patch } : r)),
    );

  const ordered = WEEK_ORDER.map((d) =>
    rows.find((r) => r.weekday === d),
  ).filter((r): r is HoursRow => r !== undefined);
  const dirty = JSON.stringify(rows) !== JSON.stringify(initial);

  const onSave = () => {
    setShowErrors(true);
    if (Object.keys(errors).length > 0) {
      toast.error("Fix the highlighted days first.");
      return;
    }

    save.mutate(rows, {
      onSuccess: () => {
        toast.success("Opening hours saved.");
        setShowErrors(false);
      },
      onError: (error) => toast.error(saveErrorMessage(error, "opening hours")),
    });
  };

  return (
    <div>
      <p className="label-mon text-muted">All times are shop time</p>
      <ul className="mt-4 border-t border-line">
        {ordered.map((row) => {
          const error = showErrors ? errors[row.weekday] : undefined;
          const name = WEEKDAY_NAMES[row.weekday] ?? "";

          return (
            <li
              key={row.weekday}
              className="grid items-center gap-x-6 gap-y-2 border-b border-line py-4 sm:grid-cols-[16rem_12rem_1fr]"
            >
              <span className="display-md">{name}</span>
              <label className="flex min-h-12 items-center gap-2">
                <input
                  type="checkbox"
                  checked={!row.isClosed}
                  onChange={(e) =>
                    change(row.weekday, { isClosed: !e.target.checked })
                  }
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "relative h-6 w-11 rounded-full transition-colors duration-300",
                    "after:absolute after:left-1 after:top-1 after:size-4",
                    "after:rounded-full after:bg-cream after:transition-transform after:duration-300",
                    !row.isClosed
                      ? "bg-burgundy after:translate-x-5"
                      : "bg-beige",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-burgundy",
                  )}
                />
                <span className="text-sm font-medium text-muted">
                  {row.isClosed ? "Closed" : "Opened"}
                </span>
              </label>

              <div className={cn("flex flex-wrap items-center gap-3")}>
                {/* <label htmlFor={``}>{name} opens</label> */}
                <input
                  id={`open-${row.weekday}`}
                  type="time"
                  value={row.opensAt}
                  onChange={(e) =>
                    change(row.weekday, { opensAt: e.target.value })
                  }
                  disabled={row.isClosed}
                  className={cn(
                    "min-h-12 rounded-xl border bg-cream px-3 disabled:opacity-40",
                    error ? "border-burgundy" : "border-line",
                  )}
                />
                <span>to</span>
                <input
                  id={`close-${row.weekday}`}
                  type="time"
                  value={row.closesAt}
                  onChange={(e) =>
                    change(row.weekday, { closesAt: e.target.value })
                  }
                  disabled={row.isClosed}
                  className={cn(
                    "min-h-12 rounded-xl border bg-cream px-3 disabled:opacity-40",
                    error ? "border-burgundy" : "border-line",
                  )}
                />
                {row.weekday === 1 && !row.isClosed && (
                  <button
                    type="button"
                    onClick={() => setRows((r) => applyToOpenDays(r, 1))}
                    className="label-mono py-2 text-burgundy underline underline-offset-4 "
                  >
                    Use for all open days
                  </button>
                )}
              </div>
              {error && (
                <p className="text-sm text-burgundy sm:col-start-1">{error}</p>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button onClick={onSave} disabled={!dirty || save.isPending}>
          {save.isPending ? (
            <>
              <Loader size={16} /> Saving...
            </>
          ) : (
            "Save hours"
          )}
        </Button>
        <Button
          onClick={() => {
            setRows(initial);
            setShowErrors(false);
          }}
          disabled={!dirty || save.isPending}
          variant="secondary"
        >
          Discard changes
        </Button>
      </div>
    </div>
  );
};

export default HourEditor;
