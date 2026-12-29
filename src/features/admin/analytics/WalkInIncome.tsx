import { formatDayHeading } from "@/features/booking/time";
import WalkInForm from "./WalkInForm";
import { formatCurrency } from "@/lib/format";
import { useShopInfo } from "@/features/shop/querys";
import { useAdminWalkIns } from "./walkInQueries";
import WalkInRow from "./WalkInRow";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";

const WalkInIncome = ({ from, to }: { from: string; to: string }) => {
  const shop = useShopInfo();
  const { data, isPending, isError, refetch } = useAdminWalkIns(from, to);
  const total = (data ?? []).reduce((sum, entry) => sum + entry.amount, 0);
  return (
    <div className="space-y-6 bg-cream p-5 md:p-6">
      <div>
        <h3 className="display-md">Walk-in Income</h3>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Add money from customers who came in without a booking. It counts
          toward revenue on the day you choose. It doesn't count as booking.
        </p>
      </div>

      <WalkInForm />

      <div className="border-t border-line py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <h4 className="text-sm text-muted">
            Entries from {formatDayHeading(from)} to {formatDayHeading(to)}
          </h4>
          {data && data.length > 0 ? (
            <p className="tabular-nums text-espresso label-mono">
              {formatCurrency(total, { currency: shop.currency })} in total
            </p>
          ) : null}
        </div>

        <div className="mt-3">
          {isPending && <LoadingRows rows={3} />}
          {isError && (
            <ErrorNotice what="walk-in income" onRetry={() => void refetch()} />
          )}
          {data && data.length === 0 && (
            <EmptyNotice>No walk-in income in this period.</EmptyNotice>
          )}

          {data && data.length > 0 ? (
            <ul className="border-t border-line">
              {data.map((entry) => (
                <li key={entry.id}>
                  <WalkInRow entry={entry} currency={shop.currency} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default WalkInIncome;
