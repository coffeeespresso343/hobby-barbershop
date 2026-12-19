import Hero from "@/features/home/sections/Hero";
import hero from "@/assets/hero/hero-1.jpg";
import InfoStrip from "@/features/home/sections/InfoStrip";
import ServicesSection from "@/features/home/sections/ServicesSection";
import AboutSection from "@/features/home/sections/AboutSection";
import GallerySection from "@/features/home/sections/GallerySection";
import BookingCta from "@/features/home/sections/BookingCta";
import {
  sampleGallery,
  sampleImags,
  sampleServices,
} from "@/features/home/simpleData";

const HomePage = () => {
  return (
    <>
      <Hero imageUrl={hero} />
      <InfoStrip />
      <ServicesSection services={sampleServices} />
      <AboutSection imageUrl={sampleImags.about} />
      <GallerySection items={sampleGallery} />
      <BookingCta />
    </>
  );
};

export default HomePage;
