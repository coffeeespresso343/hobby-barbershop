import { Photo } from "@/components/ui/Photo";
import Reveal from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/cn";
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

        <ul className="mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:grid-cols-3">
          {items.map((item, index) => (
            <li key={item.id} className={cn(index % 3 === 1 && "md:mt-12")}>
              <figure>
                <Photo
                  src={item.imageUrl}
                  alt={item.alt}
                  label={`Photo: ${item.caption}`}
                  className="aspect-[3/4] w-full"
                />
                <figcaption className="label-mono mt-3 flex justify-between gap-4 text-muted">
                  <span>No. {String(index + 1).padStart(2, "0")}</span>
                  <span>{item.caption}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default GallerySection;
