import { useState } from "react";
import { useShopInfo } from "../shop/querys";
import { useMyAppointment } from "./queries";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import { splitAppointments } from "./helpers";
import { Button, ButtonLink } from "@/components/ui/Button";
import AppointmentCard from "./AppointmentCard";

const HISTORY_PAGE = 5;

const AppointmentsPanel = () => {
  const { data, isPending, isError, refetch } = useMyAppointment();
  const shop = useShopInfo();
  const [historyShown, setHistoryShown] = useState(HISTORY_PAGE);

  if (isPending) return <LoadingRows rows={2} />;
  if (isError)
    return <ErrorNotice what="appointments" onRetry={() => void refetch()} />;

  const { upcoming, history } = splitAppointments(data);
  const shopLocation = [...shop.addressLines, shop.city]
    .filter(Boolean)
    .join(", ");

  const cardProps = {
    timeZone: shop.timezone,
    currency: shop.currency,
    cancelCutoffMinutes: shop.cancelCutoffMinutes,
    shopName: shop.name,
    shopLocation,
  };

  return (
    <div className="space-y-12">
      <section>
        <h3 className="label-mono mt-2 text-muted">
          Upcoming ({upcoming.length})
        </h3>
        {upcoming.length === 0 ? (
          <div className="mt-4 space-y-4">
            <EmptyNotice>You have no upcoming bookings.</EmptyNotice>
            <ButtonLink to="/book">Book a chair</ButtonLink>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {upcoming.map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                upcoming
                {...cardProps}
              />
            ))}
          </ul>
        )}
      </section>

      {history.length > 0 ? (
        <section>
          <h3 className="label-mono text-muted">
            Past and cancelled ({history.length})
          </h3>
          <ul className="mt-4 space-y-3">
            {history.slice(0, historyShown).map((appointment) => (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                upcoming={false}
                {...cardProps}
              />
            ))}
          </ul>
          {history.length > historyShown ? (
            <Button
              variant="secondary"
              onClick={() => setHistoryShown((count) => count + HISTORY_PAGE)}
              className="mt-4"
            >
              Show more
            </Button>
          ) : null}
        </section>
      ) : null}
    </div>
  );
};

export default AppointmentsPanel;
