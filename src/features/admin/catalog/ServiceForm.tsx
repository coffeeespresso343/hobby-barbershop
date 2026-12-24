import { TextAreaField, TextField } from "@/components/ui/Field";
import { useSaveService, type AdminService } from "./queries";
import { CheckboxField } from "@/components/ui/Control";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/toast/toastContext";
import { useMemo } from "react";
import {
  makeServiceSchema,
  toServicePayload,
  type ServiceValues,
} from "./schemas";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toMajorUnits } from "@/lib/format";
import { Loader } from "lucide-react";
import { saveErrorMessage } from "../shared";

interface Props {
  service?: AdminService;
  currency: string;
  onDone: () => void;
}

const ServiceForm = ({ service, currency, onDone }: Props) => {
  const toast = useToast();
  const save = useSaveService();
  const schema = useMemo(() => makeServiceSchema(currency), [currency]);
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ServiceValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: service?.name ?? "",
      description: service?.description ?? "",
      price: service?.price
        ? String(toMajorUnits(service.price, currency))
        : "",
      duration: service?.durationMinutes ? String(service.durationMinutes) : "",
      sortOrder: service ? String(service.sortOrder) : "0",
      isActive: service?.isActive ?? true,
    },
  });

  const onSubmit = handleSubmit((values) =>
    save.mutate(
      { id: service?.id, payload: toServicePayload(values, currency) },
      {
        onSuccess: () => {
          toast.success(
            service
              ? "Service updated successfully."
              : "New service added successfully.",
          );
          onDone();
        },
        onError: (error) => toast.error(saveErrorMessage(error, "service")),
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <TextField
        label="Name"
        placeholder={service ? service.name : "Enter service name"}
        error={errors.name?.message}
        {...register("name")}
      />
      <TextAreaField
        label="Description"
        hint="Shown on the service page. Up to 300 characters."
        {...register("description")}
      />
      {errors.description && (
        <p className="-mt-3 text-sm text-burgundy">
          {errors.description.message}
        </p>
      )}
      <div className="grid grid-cols-3 gap-5">
        <TextField
          label="Price"
          inputMode="decimal"
          hint={
            service
              ? "Existing bookings keep the price they were made at."
              : undefined
          }
          error={errors.price?.message}
          {...register("price")}
        />
        <TextField
          label="Duration"
          inputMode="numeric"
          error={errors.duration?.message}
          {...register("duration")}
        />
        <TextField
          label="Order"
          inputMode="numeric"
          error={errors.sortOrder?.message}
          {...register("sortOrder")}
        />
      </div>
      <CheckboxField label="Visible to customers" {...register("isActive")} />
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="secondary" disabled={save.isPending} onClick={onDone}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={save.isPending || !isDirty}
          className="w-[50%]"
        >
          {save.isPending && <Loader size={14} className="animate-spin" />}
          {save.isPending ? "Saving..." : "Save service"}
        </Button>
      </div>
    </form>
  );
};

export default ServiceForm;
