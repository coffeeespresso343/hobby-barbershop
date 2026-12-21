import { SectionLabel } from "@/components/ui/SectionLabel";
import BookingFlow from "@/features/booking/BookingFlow";

const BookingPage = () => {
  return (
    <>
      <section className="border-b border-line bg-beige py-16 md:py-24">
        <div className="container-page">
          <SectionLabel>Online booking</SectionLabel>
          <h1 className="display-lg mt-6 max-w-3xl">Book a chair</h1>
        </div>
      </section>

      <section className="bg-cream py-12 md:py-16">
        <div className="container-page">
          <BookingFlow />
        </div>
      </section>
    </>
  );
};

export default BookingPage;
