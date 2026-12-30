import { ErrorNotice, LoadingRows } from "@/components/ui/AsyncState";
import { formatDateTime, STAT_LABEL } from "./helpers";
import { useUserAppointments } from "./queries";
import { cn } from "@/lib/cn";
import { formatCurrency } from "@/lib/format";

const UserBookings = ({
  userId,
  currency,
  timeZone,
}: {
  userId: string;
  currency: string;
  timeZone: string;
}) => {
  const { data, isPending, isError, refetch } = useUserAppointments(
    userId,
    true,
  );

  if (isPending) return <LoadingRows rows={2} />;
  if (isError)
    return <ErrorNotice what="bookings" onRetry={() => void refetch()} />;
  if (data.length === 0)
    return <p className="mt-2 text-muted">No bookings yet.</p>;

  return (
    <div className="mt-2">
      <ul className="border-t border-line">
        {data.map((a) => (
          <li
            key={a.id}
            className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-3"
          >
            <div className="min-w-0">
              <p className="tabular-nums text-espresso">
                {formatDateTime(a.startsAt, timeZone)}
              </p>
              <p className="text-sm text-muted">
                {a.serviceName} with {a.barberName}
              </p>
            </div>
            <p className="text-sm">
              <span
                className={cn(
                  "label-mono mr-4",
                  a.status === "confirmed" ? "text-burgundy" : "text-muted",
                )}
              >
                {STAT_LABEL[a.status]}
              </span>{" "}
              <span className="tabular-nums text-espresso">
                {formatCurrency(a.price, { currency })}
              </span>
            </p>
          </li>
        ))}
      </ul>
      {data.length >= 30 ? (
        <p className="mt-2 text-sm text-muted">
          Showing the 30 most recent bookings.
        </p>
      ) : null}
    </div>
  );
};

export default UserBookings;
