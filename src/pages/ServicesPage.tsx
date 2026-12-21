import { ButtonLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import ServiceList from "@/features/services/ServiceList";

const ServicesPage = () => {
  return (
    <>
      <section className="border-b border-line bg-beige py-20 md:py-28">
        <div className="container-page">
          <SectionLabel>The menu</SectionLabel>
          <h1 className="display-lg mt-6 max-w-3xl">The usuals.</h1>
          <p className="mt-6 max-w-xl text-muted">
            Every service includes a consulation and a clean finish. Pick one,
            choose your style and take a seat.
          </p>
        </div>
      </section>
      <section className="bg-cream py-16 md:py-24">
        <div className="container-page max-w-4xl">
          <ServiceList />
          <ButtonLink to="/book" className="mt-12">
            Book a chair
          </ButtonLink>
        </div>
      </section>
    </>
  );
};

export default ServicesPage;
