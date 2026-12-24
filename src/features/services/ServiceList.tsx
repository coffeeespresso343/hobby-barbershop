import Reveal from "@/components/ui/Reveal";
import { useService, useShopInfo } from "../shop/querys";
import { Link } from "react-router-dom";
import { formatCurrency } from "@/lib/format";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";

const ServiceList = ({ limit }: { limit?: number }) => {
  const { data, isPending, isError, refetch } = useService();
  const shop = useShopInfo();

  if (isPending) return <LoadingRows rows={4} />;
  if (isError)
    return <ErrorNotice what="services" onRetry={() => void refetch()} />;
  if (data.length === 0) {
    return (
      <EmptyNotice>
        The service list is being updated. Check back soon.
      </EmptyNotice>
    );
  }

  const services = limit ? data?.slice(0, limit) : data;

  return (
    <ul className="border-t border-line">
      {services?.map((service, index) => (
        <li key={service.id} className="border-b border-line">
          <Reveal delay={Math.min(index, 5) * 80}>
            <Link
              to={`/book?service=${service.id}`}
              className="grid group grid-cols-[1fr_auto] gap-x-6 gap-y-2 py-7"
            >
              <h3 className="display-md transition-all duration-300 ease-soft group-hover:translate-x-1 group-hover:text-burgundy">
                {service.name}
              </h3>
              <p className="font-display text-2xl font-medium text-burgundy">
                {formatCurrency(service.price, { currency: shop.currency })}
              </p>
              <p className="max-w-md text-muted">{service.description}</p>
              <p className="label-mono self-end justify-self-end text-muted">
                {service.durationMinutes} min
              </p>
            </Link>
          </Reveal>
        </li>
      ))}
    </ul>
  );
};

export default ServiceList;
