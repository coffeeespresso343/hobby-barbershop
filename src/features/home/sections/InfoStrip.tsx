import { summarizeOpenDays } from "@/features/shop/hours";
import { useBusinessHours, useShopInfo } from "@/features/shop/querys";
import { cn } from "@/lib/cn";

const InfoStrip = () => {
  const shop = useShopInfo();
  const { data: hours } = useBusinessHours();
  const items = [
    shop.name,
    "Cuts & Wash",
    "Independent Barbershop",
    hours ? summarizeOpenDays(hours) : "",
  ].filter(Boolean);

  return (
    <section className="border-y border-line bg-beige">
      <ul className="container-page grid grid-cols-2 gap-x-8 gap-y-3 py-5 sm:grid-cols-2 lg:flex lg:justify-between">
        {items.map((item) => (
          <li
            key={item}
            className="label-mono flex items-center gap-3 text-espresso"
          >
            <span className={cn("size-1.5 shrink-0 rotate-45 bg-burgundy")} />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default InfoStrip;
