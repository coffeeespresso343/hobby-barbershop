import { useState } from "react";
import { useDeleteGalleryItem, type AdminGalleryItem } from "./queries";
import { Thumb } from "./Thumb";
import { getMediaUrl } from "@/lib/media";
import GalleryEditForm from "./GalleryEditForm";
import { ActiveBadge, ConfirmDelete } from "../AdminUi";
import { useToast } from "@/components/toast/toastContext";
import { cn } from "@/lib/cn";
import { saveErrorMessage } from "../shared";
import { PencilLine } from "lucide-react";

const GalleryCard = ({ item }: { item: AdminGalleryItem }) => {
  const [editing, setEditing] = useState(false);
  const toast = useToast();
  const remove = useDeleteGalleryItem();

  return (
    <li
      className={cn(
        "border rounded-2xl border-line",
        item.isPublished ? "bg-cream" : "bg-cream/60",
      )}
    >
      <Thumb
        src={getMediaUrl(item.imagePath)}
        alt={item.alt || item.caption || "Gallery photo"}
        className="aspect-[4/5] w-full"
      />
      <div className="p-4">
        {editing ? (
          <GalleryEditForm item={item} onDone={() => setEditing(false)} />
        ) : (
          <>
            <p className="font-display text-2xl">
              {item.caption || <span>No caption</span>}
            </p>
            <p className="label-mono mt-1 text-espresso">
              order - {item.sortOrder}
            </p>
            <div className="mt-3 flex items-center justify-between gap-x-4 gap-y-2">
              <ActiveBadge
                active={item.isPublished}
                activeLabel="Published"
                inactiveLabel="Hidden"
              />
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex shrink-0 items-center justify-center size-8 rounded-lg bg-beige/40 text-muted"
                >
                  <PencilLine size={16} />
                </button>
                <ConfirmDelete
                  name="this photo"
                  pending={remove.isPending}
                  onConfirm={() =>
                    remove.mutate(item, {
                      onSuccess: () =>
                        toast.success("Photo deleted successfully."),
                      onError: (error) =>
                        toast.error(saveErrorMessage(error, "photo")),
                    })
                  }
                />
              </div>
            </div>
          </>
        )}
      </div>
    </li>
  );
};

export default GalleryCard;
