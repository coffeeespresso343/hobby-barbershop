import { useToast } from "@/components/toast/toastContext";
import { useDeleteWalkIn, type WalkIn } from "./walkInQueries";
import { formatCurrency } from "@/lib/format";
import { formatDayHeading } from "@/features/booking/time";
import { ConfirmDelete } from "../AdminUi";
import { saveErrorMessage } from "../shared";

const WalkInRow = ({
  entry,
  currency,
}: {
  entry: WalkIn;
  currency: string;
}) => {
  const toast = useToast();
  const remove = useDeleteWalkIn();
  const amount = formatCurrency(entry.amount, { currency });

  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-line py-4">
      <div className="min-w-0">
        <p className="text-espresso">
          <span className="tabular-nums">
            {formatDayHeading(entry.earnedOn)}
          </span>
          {entry.barbarName ? (
            <span className="text-muted">, {entry.barbarName}</span>
          ) : null}
        </p>
        {entry.note && (
          <p className="mt-1 break-words text-sm text-muted">{entry.note}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="font-display text-xl tabular-nums text-burgundy">
          {amount}
        </p>
        <ConfirmDelete
          name={`${amount} on ${formatDayHeading(entry.earnedOn)}`}
          pending={remove.isPending}
          onConfirm={() =>
            remove.mutate(entry.id, {
              onSuccess: () => toast.success("Walk-in income removed."),
              onError: (error) =>
                toast.error(saveErrorMessage(error, "walk-in income")),
            })
          }
        />
      </div>
    </div>
  );
};

export default WalkInRow;
