import { useToast } from "@/components/toast/toastContext";
import { useDeleteService, type AdminService } from "./queries";
import { formatCurrency } from "@/lib/format";
import { ActiveBadge, ConfirmDelete } from "../AdminUi";
import { saveErrorMessage } from "../shared";
import { cn } from "@/lib/cn";
import { PencilLine } from "lucide-react";

interface Props {
  service: AdminService;
  currency: string;
  onEdit: () => void;
}
const ServiceRow = ({ service, currency, onEdit }: Props) => {
  const toast = useToast();
  const remove = useDeleteService();

  return (
    <div
      className={cn(
        "border rounded-2xl border-line p-5",
        service.isActive ? "bg-cream" : "bg-cream/60",
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className={cn("display-md", !service.isActive && "text-muted")}>
          {service.name}
        </h3>
        <p className="font-display text-xl text-burgundy">
          {formatCurrency(service.price, { currency: currency })}
        </p>
      </div>
      <p className="mt-1 label-mono text-muted">
        {service.durationMinutes} min - order {service.sortOrder}
      </p>
      {service.description && (
        <p className="mt-2 text-muted">{service.description}</p>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <ActiveBadge active={service.isActive} />
        <div className="flex gap-4">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center justify-center size-8 rounded-lg bg-beige/40 text-muted"
          >
            <PencilLine size={16} />
          </button>
          <ConfirmDelete
            name={service.name}
            pending={remove.isPending}
            onConfirm={() =>
              remove.mutate(service.id, {
                onSuccess: () =>
                  toast.success(`Successfully deleted ${service.name}.`, {
                    title: "Service deletion",
                  }),
                onError: (error) =>
                  toast.error(saveErrorMessage(error, "service")),
              })
            }
          />
        </div>
      </div>
    </div>
  );
};

export default ServiceRow;
