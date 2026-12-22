import { siFacebook, siInstagram, siTelegram, siTiktok } from "simple-icons";
import { navItems } from "@/config/site";
import { BusFront, Clock, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useBusinessHours, useShopInfo } from "@/features/shop/querys";
import { groupBusinessHours } from "@/features/shop/hours";

const columnTitle = "label-mono text-gold";
const columnBody = "mt-5 space-y-2 text-beige";

const Footer = () => {
  const year = new Date().getFullYear();
  const shop = useShopInfo();
  const { data: hours } = useBusinessHours();
  const hourLines = hours ? groupBusinessHours(hours) : [];
  const telHref = shop.phone.replace(/[^\d+]/g, "");
  const SOCIAL_LINKS = [
    {
      id: "social-tt",
      value: "Phyo San Linn",
      href: shop.tiktokUrl,
      icon: siTiktok,
    },
    {
      id: "social-fb",
      value: "Phyo San Linn",
      href: shop.facebookUrl,
      icon: siFacebook,
    },
    {
      id: "social-ig",
      value: "Phyo San Linn",
      href: shop.tiktokUrl,
      icon: siInstagram,
    },

    {
      id: "social-tg",
      value: "Phyo San Linn",
      href: shop.tiktokUrl,
      icon: siTelegram,
    },
  ];

  return (
    <footer data-surface="dark" className="bg-espresso text-beige">
      <div className="container-page pt-20 pb-10 md:pt-28">
        <p className="font-display text-[clamp(3.25rem,13.5vw,12rem)] font-semibold uppercase leading-[0.85] tracking-[-0.01em] text-cream">
          Hobby
          <br />
          Barbershop
        </p>
        <span className="mt-10 block h-px w-16 bg-gold" />

        <div className="mt-12 grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
          <section className="border border-line/20 bg-black/20 px-4 py-3 rounded-xl">
            <h2 className={columnTitle}>Visit</h2>
            <address className={`${columnBody} not-italic`}>
              {shop.addressLines.map((line, index) => (
                <p key={line} className="flex gap-1.5 items-center">
                  {index === 0 ? <MapPin size={14} /> : <BusFront size={14} />}
                  {line}
                </p>
              ))}
              <p className="pt-2 flex gap-1.5 items-center">
                <Phone size={14} />
                {shop.phone ? (
                  <a
                    href={`tel:${telHref}`}
                    className="transition-colors duration-300 hover:text-cream"
                  >
                    {shop.phone}
                  </a>
                ) : (
                  "-"
                )}
              </p>
              <p className="flex items-center gap-1.5">
                <Mail size={14} />
                {shop.email ? (
                  <a href={`mailto:${shop.email}`}>{shop.email}</a>
                ) : null}
              </p>
            </address>
          </section>
          <section className="border border-line/20 bg-black/20 px-4 py-3 rounded-xl">
            <h2 className={columnTitle}>Hours</h2>
            <dl className={columnBody}>
              {hourLines.map((entry) => (
                <div key={entry.days}>
                  <dt className="text-cream flex items-center gap-1.5">
                    <Clock size={14} />
                    {entry.days}
                  </dt>
                  <dd className="ml-5">{entry.hours}</dd>
                </div>
              ))}
            </dl>
          </section>

          <nav className="border border-line/20 bg-black/20 px-4 py-3 rounded-xl">
            <h2 className={columnTitle}>Explore</h2>
            <ul className={columnBody}>
              {navItems.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="transition-colors duration-300 hover:text-cream"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/book"
                  className="transition-colors duration-300 hover:text-cream"
                >
                  Book a chair
                </Link>
              </li>
            </ul>
          </nav>

          <nav className="border border-line/20 bg-black/20 px-4 py-3 lg:h-fit rounded-xl">
            <h2 className={columnTitle}>Follow</h2>
            <ul
              className={`${columnBody} flex gap-2 items-center justify-between`}
            >
              {SOCIAL_LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-burgundy/60 p-2 rounded-xl flex items-center justify-center"
                  >
                    <span className="inline-flex items-center gap-1 transition-colors duration-300 hover:text-cream">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-4 w-4"
                      >
                        <path d={l.icon.path} />
                      </svg>
                    </span>
                    {/* {l.value} */}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="label-mono mt-16 text-center flex flex-col gap-2 border-t border-beige/25 pt-6 text-beige sm:flex-row sm:justify-between">
          <p>&copy; {year} Hobby Barbershop</p>
          <p>{shop.city}</p>
          {/* <p>
            Developed by{" "}
            <a href="https://linnkhant.vercel.app" className="underline">
              Linn Khant
            </a>
          </p> */}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
