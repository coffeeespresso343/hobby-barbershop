import { SectionLabel } from "@/components/ui/SectionLabel";
import GalleryGrid from "@/features/gallery/GalleryGrid";
import { sampleGallery } from "@/features/home/simpleData";

const GalleryPage = () => {
  return (
    <>
      <section className="border-b border-line bg-beige py-20 md:py-28">
        <div className="container-page">
          <SectionLabel>Recent work</SectionLabel>
          <h1 className="display-lg mt-6 max-w-3xl">The lookbook.</h1>
          <p className="mt-6 max-w-xl text-muted">
            A look at what leaves the chair. Photos are added by the shop.
          </p>
        </div>
      </section>

      <section className="bg-cream pb-24 md:pb-32">
        <div className="container-page">
          <GalleryGrid items={sampleGallery} />
        </div>
      </section>
    </>
  );
};

export default GalleryPage;
