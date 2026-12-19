import { ButtonLink } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import Reveal from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";

interface Props {
  imageUrl: string | null;
}

const AboutSection = ({ imageUrl }: Props) => {
  return (
    <section className="bg-beige py-24 md:py-32">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-28">
        <Photo
          src={imageUrl}
          alt="The inside of Hobby Barbershop"
          label="Hobby shop interior photo"
          className="aspect-[4/5] w-full"
        />

        <div>
          <Reveal>
            <SectionLabel index="03">The Shop</SectionLabel>
            <h2 className="display-lg mt-5">
              Any age
              <br />
              Better looks
            </h2>
          </Reveal>

          <Reveal delay={100}>
            <div className="mt-8 max-w-lg space-y-5 text-espresso/80">
              <p>
                Hobby is an independent neighborhood barbershop. We keep it
                simple: a careful haircut, and an honest chat. No upselling, no
                rush, no fuss.
              </p>
              <p>
                Come in as you are and leave looking like yourself on a very
                good day.
              </p>
              <p className="editorial mt-10 max-w-md border-l-2 border-burgundy pl-6 text-2xl text-burgundy">
                A good haircut is a small thing that makes the whole week
                better.
              </p>

              <ButtonLink to="/about" className="mt-10">
                Get to know Hobby
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
