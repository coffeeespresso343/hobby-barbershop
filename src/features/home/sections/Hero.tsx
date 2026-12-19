import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import Reveal from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

interface HeroProps {
  imageUrl: string | null;
}

const Hero = ({ imageUrl }: HeroProps) => {
  return (
    <section className="grid bg-burgundy lg:min-h-[calc(100svh-5.25rem)] lg:grid-cols-2">
      <div className="flex flex-col justify-center px-5 py-16 sm:px-10 md:py-24 lg:py-20 lg:pr-16 lg:pl-[max(3rem,calc((100vw-80rem)/2+3rem))]">
        <Reveal>
          <SectionLabel index="01" tone="onDark">
            The neighborhood barbershop
          </SectionLabel>
        </Reveal>

        <Reveal delay={100}>
          <h1 className="mt-6 font-display text-[clamp(3.25rem,7.4vw,7.25rem)] leading-[0.9] font-semibold tracking-[-0.01em] text-cream uppercase">
            Good hair
            <br />
            <span className="text-beige">No fuss.</span>
          </h1>
        </Reveal>

        <Reveal delay={200}>
          <p className="mt-8 max-w-md text-lg text-beige">
            Sharp cuts, hot towels, and good service. A proper neighborhood
            barbershop
          </p>
        </Reveal>

        <Reveal delay={300}>
          <div className="mt-10 flex flex-wrap gap-4">
            <ButtonLink to="/book" variant="light" size="lg">
              Book a chair
            </ButtonLink>
            <ButtonLink to="/services" variant="outlineLight" size="lg">
              See services
            </ButtonLink>
          </div>
        </Reveal>
      </div>
      <Photo
        src={imageUrl}
        alt="Hero"
        priority
        className="min-h-[24rem] lg:min-h-0"
      />
    </section>
  );
};

export default Hero;
