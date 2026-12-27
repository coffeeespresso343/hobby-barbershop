import { useToast } from "@/components/toast/toastContext";
import { ActiveBadge, ConfirmDelete } from "../AdminUi";
import { useDeleteBarber, type AdminBarber } from "./queries";
import { saveErrorMessage } from "../shared";
import { cn } from "@/lib/cn";
import { PencilLine } from "lucide-react";
import { Thumb } from "../gallery/Thumb";
import { getMediaUrl } from "@/lib/media";

interface Props {
  barber: AdminBarber;
  onEdit: () => void;
}

const BarberRow = ({ barber, onEdit }: Props) => {
  const toast = useToast();
  const remove = useDeleteBarber();

  return (
    <div
      className={cn(
        "border flex gap-4 rounded-xl border-line p-5",
        barber.isActive ? "bg-cream" : "bg-cream/60",
      )}
    >
      <Thumb
        src={getMediaUrl(barber.photoPath)}
        alt={barber.photoPath ? `Photo of ${barber.name}` : ""}
        className="aspect-[4/5] w-20 shrink-0"
      />

      <div className="min-w-0 flex-1">
        <h3 className={cn("display-md", !barber.isActive && "text-muted")}>
          {barber.name}
        </h3>
        <p className="label-mono mt-1 text-muted">order {barber.sortOrder}</p>
        {barber.bio && <p className="mt-2 text-muted">{barber.bio}</p>}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <ActiveBadge active={barber.isActive} />
          <div className="flex gap-x-6">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex shrink-0 items-center justify-center size-8 rounded-lg bg-beige/40 text-muted"
            >
              <PencilLine size={16} />
            </button>
            <ConfirmDelete
              name={barber.name}
              pending={remove.isPending}
              onConfirm={() =>
                remove.mutate(barber, {
                  onSuccess: () => {
                    toast.success("Barber deleted successfully.");
                  },
                  onError: (error) =>
                    toast.error(saveErrorMessage(error, "barber")),
                })
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default BarberRow;
