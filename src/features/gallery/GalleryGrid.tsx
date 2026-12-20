import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";
import type { GalleryItem } from "@/types/content";

const GRID = "mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:grid-cols-3";

interface Props {
  items: GalleryItem[];
}

const GalleryGrid = ({ items }: Props) => {
  const data = items;
  return (
    <ul className={GRID}>
      {data.map((item, index) => (
        <li key={item.id} className={cn(index % 3 === 1 && "md:mt-12")}>
          <figure>
            <Photo
              src={item.imageUrl}
              alt={item.alt}
              label={`Photo: ${item.caption}`}
              className="aspect-[4/4] w-full"
            />

            <figcaption className="label-mono mt-3 flex justify-between gap-4 text-muted">
              <span>No. {String(index + 1).padStart(2, "0")}</span>
              <span>{item.caption}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
};

export default GalleryGrid;
