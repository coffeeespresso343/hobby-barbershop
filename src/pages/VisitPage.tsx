import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorNotice, LoadingRows } from "@/components/ui/AsyncState";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { groupBusinessHours, openStatus } from "@/features/shop/hours";
import { cn } from "@/lib/cn";
import {
  useBusinessHours,
  useShopInfo,
  useUpcomingClosures,
} from "@/features/shop/querys";
import { formatClosureRange } from "@/features/shop/closures";
import { siFacebook, siTelegram, siTiktok } from "simple-icons";

function telHref(phone: string): string {
  return phone.replace(/[^\d+]/g, "");
}

export function VisitPage() {
  const shop = useShopInfo();
  const hours = useBusinessHours();

  const address = [...shop.addressLines, shop.city].filter(Boolean);
  const mapsUrl = address.length
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.name}, ${address.join(", ")}`)}`
    : null;

  const mapsEmbedUrl =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2908.6255631888353!2d96.2285972!3d16.850979349999996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30c1930b4d75c367%3A0x7f3afcd5fdf9452e!2sHobby%20Barbershop!5e1!3m2!1sen!2smm!4v1798631073073!5m2!1sen!2smm";

  const status = hours.data ? openStatus(hours.data, shop.timezone) : null;

  const social = [
    { label: "TikTok", icon: siTiktok, href: shop.tiktokUrl },
    { label: "Facebook", icon: siFacebook, href: shop.facebookUrl },
    { label: "Telegram", icon: siTelegram, href: shop.telegramUrl },
  ].filter(
    (item): item is { label: string; icon: typeof siTiktok; href: string } =>
      item.href !== null,
  );

  const closures = useUpcomingClosures();

  return (
    <>
      <section className="border-b border-line bg-beige py-20 md:py-28">
        <div className="container-page">
          <SectionLabel>Visit</SectionLabel>
          <h1 className="display-lg mt-6 max-w-3xl">Come say hello.</h1>
          <p className="mt-6 max-w-xl text-muted">
            Walk in, call ahead or book a chair online. We will have the seat
            on.
          </p>
          {status ? (
            <p
              role="status"
              className="label-mono mt-8 inline-flex items-center gap-3  px-1 py-3 text-burgundy"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-2 rotate-45",
                  status.open
                    ? "bg-burgundy animate-ping"
                    : "border border-burgundy",
                )}
              />
              {status.label}
            </p>
          ) : null}
        </div>
      </section>

      <section
        aria-label="Contact and opening hours"
        className="py-16 md:py-24"
      >
        <div className="container-page grid gap-14 lg:grid-cols-2 lg:gap-24">
          <div className="space-y-10">
            <div>
              <h2 className="label-mono flex items-center gap-3 text-burgundy">
                <MapPin aria-hidden="true" className="size-4" />
                Find us
              </h2>
              {address.length ? (
                <address className="mt-4 text-xl leading-relaxed not-italic">
                  {address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
              ) : (
                <p className="mt-4 text-muted">
                  Our address will be listed here soon.
                </p>
              )}
              {mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="label-mono mt-4 inline-block border-b border-burgundy py-1 text-burgundy hover:text-espresso"
                >
                  Open in Maps
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
              <div className="overflow-hidden mt-6 border rounded-2xl border-line bg-beige">
                <iframe
                  title={`Location of ${shop.name}`}
                  src={mapsEmbedUrl}
                  width="100%"
                  height="320"
                  style={{ border: 0 }}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="block w-full"
                />
              </div>
            </div>

            {shop.phone || shop.email ? (
              <div>
                <h2 className="label-mono text-burgundy">Get in touch</h2>
                <ul className="mt-4 space-y-3 text-xl">
                  {shop.phone ? (
                    <li className="flex items-center gap-3">
                      <Phone aria-hidden="true" className="size-5 text-muted" />
                      <a
                        href={`tel:${telHref(shop.phone)}`}
                        className="hover:text-burgundy"
                      >
                        {shop.phone}
                      </a>
                    </li>
                  ) : null}
                  {shop.email ? (
                    <li className="flex items-center gap-3">
                      <Mail aria-hidden="true" className="size-5 text-muted" />
                      <a
                        href={`mailto:${shop.email}`}
                        className="break-all hover:text-burgundy"
                      >
                        {shop.email}
                      </a>
                    </li>
                  ) : null}
                </ul>
              </div>
            ) : null}

            {social.length ? (
              <div>
                <h2 className="label-mono text-burgundy">Follow along</h2>
                <ul className="mt-4 flex flex-wrap gap-4">
                  {social.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-beige p-2 rounded-xl flex items-center justify-center"
                      >
                        <span className="inline-flex items-center gap-1 transition-colors duration-300 hover:text-cream">
                          <svg
                            viewBox="0 0 24 24"
                            fill="currentColor"
                            className="h-4 w-4"
                          >
                            <path d={item.icon.path} />
                          </svg>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div>
            <h2 className="label-mono flex items-center gap-3 text-burgundy">
              <Clock aria-hidden="true" className="size-4" />
              Opening hours
            </h2>
            {hours.isPending ? <LoadingRows rows={2} /> : null}
            {hours.isError ? (
              <ErrorNotice
                what="opening hours"
                onRetry={() => void hours.refetch()}
              />
            ) : null}
            {hours.data ? (
              <dl className="mt-4 border-t border-line">
                {groupBusinessHours(hours.data).map((line) => (
                  <div
                    key={line.days}
                    className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line py-4"
                  >
                    <dt className="font-display text-xl tracking-wide uppercase">
                      {line.days}
                    </dt>
                    <dd className={cn(line.hours === "Closed" && "text-muted")}>
                      {line.hours}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {closures.data && closures.data.length > 0 ? (
              <div className="mt-10">
                <h2 className="label-mono text-burgundy">Closed on</h2>
                <ul className="mt-4 border-t border-line">
                  {closures.data.map((item) => (
                    <li
                      key={`${item.startsOn}-${item.endsOn}-${item.reason}`}
                      className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line py-4"
                    >
                      <span>
                        {formatClosureRange(item.startsOn, item.endsOn)}
                      </span>
                      {item.reason ? (
                        <span className="text-muted">{item.reason}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {/* <p className="mt-4 text-sm text-muted">
              Times are local to the shop ({zoneLabel(shop.timezone)}).
            </p> */}
            <ButtonLink to="/book" className="mt-10">
              Book a chair
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
