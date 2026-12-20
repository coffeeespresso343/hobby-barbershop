import { ButtonLink } from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { formatCurrency } from "@/lib/format";
import type { Service } from "@/types/content";
import { Link } from "react-router-dom";

interface Props {
  services: Service[];
}
const ServicesSection = ({ services }: Props) => {
  return (
    <section className="bg-cream py-24 md:py-32">
      <div className="container-page grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <SectionLabel index="02">The menu</SectionLabel>
              <h2 className="display-lg mt-5">The usuals.</h2>
              <p className="mt-6 max-w-sm text-muted">
                A short list, done properly. Pick one and take a seat.
              </p>
              <ButtonLink to="/services" className="mt-8">
                All services
              </ButtonLink>
            </Reveal>
          </div>
        </div>

        <ul className="border-t border-line lg:col-span-7">
          {services.map((s, i) => (
            <li key={s.id} className="border-b border-line">
              <Reveal delay={i * 80}>
                <Link
                  to={`/book?service=${s.id}`}
                  className="grid group grid-cols-[1fr_auto] gap-x-6 gap-y-2 py-7"
                >
                  <h3 className="display-md transition-all duration-300 ease-soft group-hover:translate-x-1 group-hover:text-burgundy">
                    {s.name}
                  </h3>
                  <p className="font-display text-2xl font-medium text-burgundy">
                    {formatCurrency(s.price)}
                  </p>
                  <p className="max-w-md text-muted">{s.description}</p>
                  <p className="label-mono self-end justify-self-end text-muted">
                    {s.durationMinutes} min
                  </p>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default ServicesSection;
