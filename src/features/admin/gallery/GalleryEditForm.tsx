import { TextField } from "@/components/ui/Field";
import { useUpdateGalleryItem, type AdminGalleryItem } from "./queries";
import { useForm } from "react-hook-form";
import { galleryTextSchema, type GalleryTextValues } from "./schemas";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/components/toast/toastContext";
import { saveErrorMessage } from "../shared";
import { CheckboxField } from "@/components/ui/Control";
import { Button } from "@/components/ui/Button";
import { Loader } from "lucide-react";

const GalleryEditForm = ({
  item,
  onDone,
}: {
  item: AdminGalleryItem;
  onDone: () => void;
}) => {
  const toast = useToast();
  const update = useUpdateGalleryItem();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<GalleryTextValues>({
    resolver: zodResolver(galleryTextSchema),
    defaultValues: {
      caption: item.caption,
      alt: item.caption,
      sortOrder: String(item.sortOrder),
      isPublished: item.isPublished,
    },
  });

  const onSubmit = handleSubmit((values) =>
    update.mutate(
      {
        id: item.id,
        caption: values.caption,
        alt: values.alt,
        sortOrder: Number(values.sortOrder),
        isPublished: values.isPublished,
      },
      {
        onSuccess: () => {
          toast.success("Photo saved.");
          onDone();
        },
        onError: (error) => toast.error(saveErrorMessage(error, "photo")),
      },
    ),
  );
  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <TextField
        label="Caption"
        error={errors.caption?.message}
        {...register("caption")}
      />
      <TextField
        label="Order"
        error={errors.sortOrder?.message}
        {...register("sortOrder")}
      />
      <CheckboxField label="Published" {...register("isPublished")} />
      <div className="flex flex-wrap justify-end gap-3">
        <Button
          variant="secondary"
          onClick={onDone}
          disabled={update.isPending}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={update.isPending || !isDirty}
          className="w-[50%]"
        >
          {update.isPending && <Loader size={14} className="animate-spin" />}
          {update.isPending ? "Updating..." : "Update"}
        </Button>
      </div>
    </form>
  );
};

export default GalleryEditForm;
