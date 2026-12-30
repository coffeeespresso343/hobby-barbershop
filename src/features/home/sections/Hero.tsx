import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import Reveal from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

interface HeroProps {
  imageUrl: string | null;
}

const Hero = ({ imageUrl }: HeroProps) => {
  return (
    <section className="flex flex-col bg-burgundy lg:min-h-[calc(100svh-5.25rem)]">
      {/* Main Split Content */}
      <div className="grid flex-1 lg:grid-cols-2">
        {/* Left Column: Copy & Conversion Elements */}
        <div className="flex flex-col justify-center px-5 py-16 sm:px-10 md:py-20 lg:pr-16 lg:pl-[max(3rem,calc((100vw-80rem)/2+3rem))]">
          <Reveal>
            <SectionLabel index="01" tone="onDark">
              The neighborhood barbershop
            </SectionLabel>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="mt-6 font-display text-[clamp(3.25rem,6.5vw,6.25rem)] leading-[0.92] font-semibold tracking-[-0.01em] text-cream uppercase">
              Sharp Look
              <br />
              <span className="text-beige">Sharp Life.</span>
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-beige/90">
              Sharp cuts, hot towels, and good service. A proper neighborhood
              barbershop tailored to your style.
            </p>
          </Reveal>

          <Reveal delay={300}>
            <div className="mt-8 flex flex-wrap gap-4">
              <ButtonLink to="/book" variant="light" size="lg">
                Book a chair
              </ButtonLink>
              <ButtonLink to="/services" variant="outlineLight" size="lg">
                See Services
              </ButtonLink>
            </div>
          </Reveal>
        </div>

        {/* Right Column: Framed Hero Photo */}
        <div className="flex items-center justify-center px-5 pb-12 sm:px-10 lg:py-16 lg:pr-[max(3rem,calc((100vw-80rem)/2+3rem))] lg:pl-8">
          <Reveal delay={200} className="relative w-full">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 -right-3 -bottom-3 left-3 hidden rounded-xl border border-beige/30 sm:block"
            />
            <Photo
              src={imageUrl}
              alt="Barber giving a precision haircut in a classic barbershop chair"
              priority
              className="relative aspect-[4/3] w-full overflow-hidden rounded-xl object-cover shadow-2xl lg:aspect-auto lg:h-[min(34rem,62vh)]"
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Hero;
