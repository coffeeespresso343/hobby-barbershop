import { getMediaUrl } from "@/lib/media";
import { Thumb } from "../gallery/Thumb";
import { useSetBarberPhoto, type AdminBarber } from "./queries";
import { useId, useState } from "react";
import { useToast } from "@/components/toast/toastContext";
import { Button } from "@/components/ui/Button";
import { prepareImage, removeImage, uploadImage } from "@/lib/mediaUpload";
import { saveErrorMessage } from "../shared";
import { ImagePlus, Loader } from "lucide-react";
import { cn } from "@/lib/cn";

export function BarberPhoto({ barber }: { barber: AdminBarber }) {
  const inputId = useId();
  const toast = useToast();
  const setPhoto = useSetBarberPhoto();
  const [busy, setBusy] = useState(false);
  const path = barber.photoPath;

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    let uploaded: string | null = null;
    try {
      uploaded = await uploadImage("barbers", await prepareImage(file));
      await setPhoto.mutateAsync({ id: barber.id, photoPath: uploaded });
      void removeImage(path);

      toast.success(`Photo of ${barber.name} saved.`);
    } catch (error) {
      void removeImage(uploaded);
      toast.error(
        error instanceof Error && /JPG|5 MB|empty/.test(error.message)
          ? error.message
          : saveErrorMessage(error, "photo"),
      );
    } finally {
      setBusy(false);
    }
  };

  const onRemove = () =>
    setPhoto.mutate(
      { id: barber.id, photoPath: null },
      {
        onSuccess: () => {
          void removeImage(path);
          toast.success(`Photo of ${barber.name} removed.`);
        },
        onError: (error) => toast.error(saveErrorMessage(error, "photo")),
      },
    );

  return (
    <div className="flex flex-wrap items-start gap-5">
      <Thumb
        src={getMediaUrl(barber.photoPath)}
        alt={barber.photoPath ? `Photo of ${barber.name}` : ""}
        className="aspect-[4/5] w-20 shrink-0"
      />

      <div className="min-w-0">
        <p className="label-mono text-espresso">Photo</p>
        <p className="mt-1 max-w-xs text-sm text-muted">
          Save as soon as you choose it. Portrait works best. JPG, PNG, WebP or
          AVIF, up to 5 MB.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <label
            htmlFor={inputId}
            className={cn(
              "inline-flex min-h-12 cursor-pointer items-center gap-2 border rounded-full border-burgundy px-6",
              "font-display text-sm font-medium uppercase tracking-tight text-burgundy",
              "focus-within:outline-2 hover:bg-burgundy hover:text-cream active:scale-95",
              "has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50",
            )}
          >
            {!busy && <ImagePlus size={16} />}
            {busy ? (
              <>
                <Loader className="animate-spin" /> Uploading...
              </>
            ) : path ? (
              "Replace photo"
            ) : (
              "Upload photo"
            )}
            <input
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={busy}
              onChange={(e) => {
                void onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
              className="sr-only"
            />
          </label>

          {path ? (
            <Button
              variant="secondary"
              onClick={onRemove}
              disabled={busy || setPhoto.isPending}
            >
              Remove
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
