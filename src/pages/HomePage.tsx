import Hero from "@/features/home/sections/Hero";
import InfoStrip from "@/features/home/sections/InfoStrip";
import ServicesSection from "@/features/home/sections/ServicesSection";
import AboutSection from "@/features/home/sections/AboutSection";
import GallerySection from "@/features/home/sections/GallerySection";
import BookingCta from "@/features/home/sections/BookingCta";
import { sampleServices } from "@/features/home/simpleData";
import { useShopInfo } from "@/features/shop/querys";

const HomePage = () => {
  const shop = useShopInfo();

  return (
    <>
      <Hero imageUrl={shop.heroImageUrl} />
      <InfoStrip />
      <ServicesSection services={sampleServices} />
      <AboutSection imageUrl={shop.aboutImageUrl} />
      <GallerySection />
      <BookingCta />
    </>
  );
};

export default HomePage;
