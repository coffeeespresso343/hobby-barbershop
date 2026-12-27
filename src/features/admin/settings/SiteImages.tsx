import { useToast } from "@/components/toast/toastContext";
import { useId, useState } from "react";
import { useSaveSettings } from "./queries";
import { Thumb } from "../gallery/Thumb";
import { getMediaUrl } from "@/lib/media";
import { Button } from "@/components/ui/Button";
import { ImagePlus, Loader } from "lucide-react";
import { cn } from "@/lib/cn";
import { prepareImage, removeImage, uploadImage } from "@/lib/mediaUpload";
import { saveErrorMessage } from "../shared";

interface SlotProps {
  label: string;
  hint: string;
  path: string | null;
  column: "hero_image_path" | "about_image_path";
}

function ImageSlot({ label, hint, path, column }: SlotProps) {
  const inputId = useId();
  const toast = useToast();
  const save = useSaveSettings();
  const [busy, setBusy] = useState(false);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    let uploaded: string | null = null;
    try {
      uploaded = await uploadImage("site", await prepareImage(file));

      await save.mutateAsync({ [column]: uploaded });
      void removeImage(path);
      toast.success(`${label} updated.`);
    } catch (error) {
      console.error("IMAGE UPLOAD ERROR:", error);

      if (error && typeof error === "object") {
        console.error("ERROR DETAILS:", {
          name: "name" in error ? error.name : undefined,
          message: "message" in error ? error.message : undefined,
          statusCode: "statusCode" in error ? error.statusCode : undefined,
          error: "error" in error ? error.error : undefined,
        });
      }

      void removeImage(uploaded);

      toast.error(
        error instanceof Error
          ? error.message
          : saveErrorMessage(error, "image"),
      );
    } finally {
      setBusy(false);
    }
  };

  const onRemove = () =>
    save.mutate(
      { [column]: null },
      {
        onSuccess: () => {
          void removeImage(path);
          toast.success(`${label} removed.`);
        },
        onError: (error) => toast.error(saveErrorMessage(error, "image")),
      },
    );

  return (
    <div>
      <h1 className="label-mono text-espresso">{label}</h1>
      <Thumb
        src={getMediaUrl(path)}
        alt={path ? `Current ${label.toLowerCase()}` : ""}
        className="mt-2 aspect-[4/3] w-full max-w-sm"
      />
      <p className="mt-2 text-sm text-muted">{hint}</p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <label
          htmlFor={inputId}
          className={cn(
            "inline-flex min-h-12 cursor-pointer items-center gap-2",
            "border rounded-2xl border-burgundy px-6 font-display text-sm font-medium uppercase tracking-normal text-burgundy",
            "focus-within:outline-2 hover:bg-burgundy hover:text-cream has-[:disabled]:pointer-events-none has-[:disabled]:opacity-50",
          )}
        >
          {busy ? (
            <>
              <Loader size={16} className="animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <ImagePlus size={16} />
              Upload photo
            </>
          )}
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={busy}
            className="sr-only"
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {path ? (
          <Button
            onClick={onRemove}
            disabled={save.isPending || busy}
            variant="secondary"
          >
            Remove
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function SiteImages({
  heroPath,
  aboutPath,
}: {
  heroPath: string | null;
  aboutPath: string | null;
}) {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <ImageSlot
        label="Home page photo"
        hint="Large photo at the top of the home page. Portrait or a square works best."
        path={heroPath}
        column="hero_image_path"
      />
      <ImageSlot
        label="About page photo"
        hint="Shown next to the shop story, JPG, PNG, WebP or AVIF, up to 5 MB."
        path={aboutPath}
        column="about_image_path"
      />
    </div>
  );
}
