import { Photo } from "@/components/ui/Photo";
import { cn } from "@/lib/cn";
import { useGalleryItems } from "../shop/querys";
import {
  EmptyNotice,
  ErrorNotice,
  SkeletonBlock,
} from "@/components/ui/AsyncState";
import { getMediaUrl } from "@/lib/media";

const GRID = "mt-14 grid gap-x-6 gap-y-12 sm:grid-cols-2 md:grid-cols-3";

const GalleryGrid = ({ limit }: { limit?: number }) => {
  const { data, isPending, isError, refetch } = useGalleryItems();

  if (isPending)
    return (
      <div className={GRID}>
        {Array.from({ length: limit ?? 6 }, (_, i) => (
          <SkeletonBlock key={i} className="aspect-[4/4] rounded-2xl w-full" />
        ))}
      </div>
    );
  if (isError)
    return (
      <div className="mt-14">
        <ErrorNotice what="photos" onRetry={() => void refetch()} />
      </div>
    );
  if (data.length === 0)
    return (
      <div className="mt-14">
        <EmptyNotice>New photos are on the way.</EmptyNotice>
      </div>
    );

  return (
    <ul className={GRID}>
      {data.map((item, index) => (
        <li key={item.id} className={cn(index % 3 === 1 && "md:mt-12")}>
          <figure className="group relative overflow-hidden">
            <Photo
              src={getMediaUrl(item.imageUrl)}
              alt={item.alt}
              label={`Photo: ${item.caption}`}
              className="aspect-[4/4] w-full transition-transform duration-700 group-hover:scale-105"
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t rounded-2xl from-black/70 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />

            {/* Caption */}
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
              <span className="label-mono text-white/60">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="display-md font-display text-cream">
                {item.caption}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
};

export default GalleryGrid;
