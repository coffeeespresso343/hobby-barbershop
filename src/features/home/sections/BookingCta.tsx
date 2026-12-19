import { ButtonLink } from "@/components/ui/Button";
import Reveal from "@/components/ui/Reveal";

const BookingCta = () => {
  return (
    <section className="bg-burgundy py-28 text-center md:py-40">
      <div className="container-page">
        <Reveal>
          <h2 className="display-xl mx-auto max-w-5xl text-cream">
            Let't get you cleaned up.
          </h2>
          <span className="mx-auto mt-10 block h-px w-16 bg-gold" />
          <p className="mx-auto mt-10 max-w-md text-lg text-beige">
            Pick a service, and a time. We'll have the chair ready.
          </p>
          <ButtonLink to="/book" variant="light" size="lg" className="mt-10">
            Book a chair
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
};

export default BookingCta;
