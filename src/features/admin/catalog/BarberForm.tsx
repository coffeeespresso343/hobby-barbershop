import { useToast } from "@/components/toast/toastContext";
import { useSaveBarber, type AdminBarber } from "./queries";
import { useForm } from "react-hook-form";
import { barberSchema, toBarberPayload, type BarberValues } from "./schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { saveErrorMessage } from "../shared";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { CheckboxField } from "@/components/ui/Control";
import { Button } from "@/components/ui/Button";
import { Loader } from "lucide-react";
import { BarberPhoto } from "./BarberPhoto";

interface Props {
  barber?: AdminBarber;
  onDone: () => void;
}
const BarberForm = ({ barber, onDone }: Props) => {
  const toast = useToast();
  const save = useSaveBarber();

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<BarberValues>({
    resolver: zodResolver(barberSchema),
    defaultValues: {
      name: barber?.name ?? "",
      bio: barber?.bio ?? "",
      sortOrder: barber ? String(barber.sortOrder) : "0",
      isActive: barber?.isActive ?? true,
    },
  });

  const onSubmit = handleSubmit((values) =>
    save.mutate(
      { id: barber?.id, payload: toBarberPayload(values) },
      {
        onSuccess: () => {
          toast.success(
            barber
              ? "Barber saved successfully"
              : "Barber updated successfully.",
          );
          onDone();
        },
        onError: (error) => toast.error(saveErrorMessage(error, "barber")),
      },
    ),
  );

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {barber ? (
        <BarberPhoto barber={barber} />
      ) : (
        <p className="text-sm text-muted">
          Save the barber first, then edit to add a photo.
        </p>
      )}
      <TextField
        label="Name"
        error={errors.name?.message}
        {...register("name")}
      />
      <TextAreaField
        label="Description"
        hint="Shown on the service page. Up to 300 characters."
        {...register("bio")}
      />
      {errors.bio && (
        <p className="-mt-3 text-sm text-burgundy">{errors.bio.message}</p>
      )}
      <div className="max-w-40">
        <TextField
          label="Order"
          inputMode="numeric"
          error={errors.sortOrder?.message}
          {...register("sortOrder")}
        />
      </div>
      <CheckboxField label="Bookable by customers" {...register("isActive")} />
      <div className="flex flex-wrap justify-end gap-3">
        <Button onClick={onDone} disabled={save.isPending} variant="secondary">
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={save.isPending || !isDirty}
          className="w-[50%]"
        >
          {save.isPending && <Loader size={14} className="animate-spin" />}
          {save.isPending ? "Saving..." : "Save barber"}
        </Button>
      </div>
    </form>
  );
};

export default BarberForm;
