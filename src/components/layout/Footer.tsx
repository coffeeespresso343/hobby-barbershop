import { navItems, siteConfig } from "@/config/site";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const columnTitle = "label-mono text-gold";
const columnBody = "mt-5 space-y-2 text-beige";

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
          <section>
            <h2 className={columnTitle}>Visit</h2>
            <address className={`${columnBody} not-italic`}>
              {siteConfig.addressLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p className="pt-2">{siteConfig.phone}</p>
              <p>{siteConfig.email}</p>
            </address>
          </section>
          <section>
            <h2 className={columnTitle}>Hours</h2>
            <dl className={columnBody}>
              {siteConfig.hours.map((entry) => (
                <div key={entry.days}>
                  <dt className="text-cream">{entry.days}</dt>
                  <dd>{entry.hours}</dd>
                </div>
              ))}
            </dl>
          </section>

          <nav>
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

          <nav>
            <h2 className={columnTitle}>Follow</h2>
            <ul className={columnBody}>
              {siteConfig.social.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors duration-300 hover:text-cream"
                  >
                    {item.label}
                    <ArrowUpRight size={16} />
                    <span className="sr-only">Open in new tab</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="label-mono mt-16 flex flex-col gap-2 border-t border-beige/25 pt-6 text-beige sm:flex-row sm:justify-between">
          <p>&copy; {year} Hobby Barbershop</p>
          <p>{siteConfig.city}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
