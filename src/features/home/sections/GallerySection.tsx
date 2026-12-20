import Reveal from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import GalleryGrid from "@/features/gallery/GalleryGrid";
import type { GalleryItem } from "@/types/content";
import { Link } from "react-router-dom";

interface Props {
  items: GalleryItem[];
}
const GallerySection = ({ items }: Props) => {
  return (
    <section className="bg-cream py-24 md:py-32">
      <div className="container-page">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel index="04">Recent work</SectionLabel>
            <h2 className="display-lg mt-5">The lookbook.</h2>
          </div>
          <Link
            to="/gallery"
            className="label-mono border-b border-burgundy pb-1 text-burgundy transition-colors duration-300 hover:text-espresso"
          >
            View the full gallery
          </Link>
        </Reveal>

        <GalleryGrid items={items} />
      </div>
    </section>
  );
};

export default GallerySection;
