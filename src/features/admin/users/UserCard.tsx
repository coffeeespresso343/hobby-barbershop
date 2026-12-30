import { useId, useState } from "react";
import { useShopInfo } from "@/features/shop/querys";
import { formatCurrency } from "@/lib/format";
import { displayName, formatDate, formatLastSeen, telHref } from "./helpers";
import { cn } from "@/lib/cn";
import type { AdminUser } from "./queries";
import UserBookings from "./UserBookings";

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="label-mono text-muted">{label}</dt>
      <dd className="mt-1 break-words text-espresso">{children}</dd>
    </div>
  );
}

const LINK = "text-burgundy underline underline-offset-4 hover:text-espresso";

const UserCard = ({ user }: { user: AdminUser }) => {
  const shop = useShopInfo();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const tel = telHref(user.phone);
  const money = (minor: number) =>
    formatCurrency(minor, { currency: shop.currency });

  return (
    <article className="border rounded-2xl border-line bg-cream p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h3
          className={cn(
            "display-md",
            user.fullName.trim() === "" && "text-muted",
          )}
        >
          {displayName(user.fullName)}
        </h3>
        <span
          className={cn(
            "label-mono rounded-md border px-2 py-1",
            user.role === "admin"
              ? "border-burgundy text-burgundy"
              : "border-line text-muted",
          )}
        >
          {user.role === "admin" ? "Admin" : "Customer"}
        </span>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label="Email">
          {user.email ? (
            <a href={`mailto:${user.email}`} className={LINK}>
              {user.email}
            </a>
          ) : (
            <span className="text-muted">Not available</span>
          )}
        </Fact>
        <Fact label="Phone">
          {tel ? (
            <a href={tel} className={LINK}>
              {user.phone}
            </a>
          ) : (
            <span className="text-muted">Not given</span>
          )}
        </Fact>
        <Fact label="Joined">{formatDate(user.joinedAt, shop.timezone)}</Fact>
        <Fact label="Last signed in">
          {formatLastSeen(user.lastSignInAt, shop.timezone)}
        </Fact>
        <Fact label="Bookings">{user.bookings}</Fact>
        <Fact label="Still to come">{user.upcoming}</Fact>
        <Fact label="Completed">
          {user.completed}
          {user.lastVisit ? (
            <span className="text-muted">
              , last on {formatDate(user.lastVisit, shop.timezone)}
            </span>
          ) : null}
        </Fact>
        <Fact label="Cancelled or missed">{user.lost}</Fact>
        <Fact label="Spent">{money(user.spentAmount)}</Fact>
      </dl>

      <div className="mt-4">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((o) => !o)}
          className="label-mono py-2 text-burgundy underline underline-offset-4 hover:text-espresso"
        >
          {open ? "Hide bookings" : "Show bookings"}
        </button>
        <div id={panelId} hidden={!open}>
          {open ? (
            <UserBookings
              userId={user.id}
              currency={shop.currency}
              timeZone={shop.timezone}
            />
          ) : null}
        </div>
      </div>
    </article>
  );
};

export default UserCard;
