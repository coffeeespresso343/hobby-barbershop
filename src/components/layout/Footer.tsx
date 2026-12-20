import { siFacebook, siInstagram, siTelegram, siTiktok } from "simple-icons";
import { navItems, siteConfig } from "@/config/site";
import {
  ArrowUpRight,
  BusFront,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import { Link } from "react-router-dom";

const columnTitle = "label-mono text-gold";
const columnBody = "mt-5 space-y-2 text-beige";

const SOCIAL_LINKS = [
  {
    value: "Phyo San Linn",
    href: "https://www.tiktok.com/@hobbybarber146283",
    icon: siTiktok,
  },
  {
    value: "Phyo San Linn",
    href: "https://www.facebook.com/profile.php?id=61567419742104",
    icon: siFacebook,
  },
  {
    value: "Phyo San Linn",
    href: "https://www.instagram.com/",
    icon: siInstagram,
  },

  {
    value: "Phyo San Linn",
    href: "https://t.me/@hobbybarbershop",
    icon: siTelegram,
  },
];

const Footer = () => {
  const year = new Date().getFullYear();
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
              {siteConfig.addressLines.map((line, index) => (
                <p key={line} className="flex gap-1.5 items-center">
                  {index === 0 ? <MapPin size={14} /> : <BusFront size={14} />}

                  {line}
                </p>
              ))}
              <p className="pt-2 flex gap-1.5 items-center">
                <Phone size={14} />
                {siteConfig.phone}
              </p>
              <p className="flex items-center gap-1.5">
                <Mail size={14} />
                {siteConfig.email}
              </p>
            </address>
          </section>
          <section className="border border-line/20 bg-black/20 px-4 py-3 rounded-xl">
            <h2 className={columnTitle}>Hours</h2>
            <dl className={columnBody}>
              {siteConfig.hours.map((entry) => (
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
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-burgundy/60 p-2 rounded-sm flex items-center justify-center"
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

        <div className="label-mono mt-16 text-center  flex flex-col gap-2 border-t border-beige/25 pt-6 text-beige sm:flex-row sm:justify-between">
          <p>&copy; {year} Hobby Barbershop</p>
          <p>{siteConfig.city}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
