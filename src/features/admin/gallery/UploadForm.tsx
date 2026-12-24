import { useToast } from "@/components/toast/toastContext";
import React, { useEffect, useRef, useState } from "react";
import { useAddGalleryItem } from "./queries";
import { Thumb } from "./Thumb";
import { Button } from "@/components/ui/Button";
import { ImagePlus, Loader } from "lucide-react";
import { saveErrorMessage } from "../shared";
import { validateImageFile } from "@/lib/imageRules";
import { cn } from "@/lib/cn";
import { TextField } from "@/components/ui/Field";

const UploadForm = () => {
  const toast = useToast();
  const add = useAddGalleryItem();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [alt, setAlt] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const choose = (picked: File | undefined) => {
    if (!picked) return;
    const problem = validateImageFile(picked);
    setFileError(problem);
    setFile(problem ? null : picked);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();

    if (!file) {
      setFileError("Choose a photo first.");
      return;
    }
    if (caption.length > 120 || alt.length > 200) {
      toast.error("Shorten caption or description. ");
    }

    add.mutate(
      { file, caption: caption, alt: alt },

      {
        onSuccess: () => {
          toast.success("Photo successfully added to gallery");
          setFile(null);
          setCaption("");
          setAlt("");
          if (fileRef.current) fileRef.current.value = "";
        },
        onError: (error) =>
          toast.error(
            error instanceof Error && /JPG|5 MB|empty/.test(error.message)
              ? error.message
              : saveErrorMessage(error, "photo"),
          ),
      },
    );
  };

  return (
    <form
      onSubmit={submit}
      className="grid gap-6 rounded-2xl border border-line p-5 md:grid-cols-[14rem_1fr] md:p-6"
    >
      <div>
        <Thumb
          src={preview}
          alt={preview ? "Selected photo preview" : ""}
          className="aspect-[4/5] w-full"
        />
      </div>
      <div className="space-y-5">
        <div>
          <label htmlFor="gallery-file" className="label-mono text-espresso">
            Photo
          </label>
          <input
            ref={fileRef}
            id="galler-file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => choose(e.target.files?.[0])}
            className="mt-2 block w-full rounded-2xl border border-line bg-cream p-3 text-sm file:mr-4 file:border-0 file:bg-burgundy file:px-2 file:rounded-2xl file:py-2 file:font-display file:uppercase file:tracking-[0.14rem] file:text-cream"
          />
          <p
            className={cn(
              "mt-2 text-sm",
              fileError ? "text-burgundy" : "text-muted",
            )}
          >
            {fileError ?? "JPG, PNG, WebP or AVIF, up to 5 MB."}
          </p>
        </div>
        <TextField
          label="Caption"
          value={caption}
          maxLength={120}
          onChange={(e) => setCaption(e.target.value)}
          hint="Optional. Shown under the photo."
        />
        <Button type="submit" disabled={add.isPending}>
          {add.isPending ? (
            <>
              <Loader className="animate-spin" /> Uploading...
            </>
          ) : (
            <>
              <ImagePlus size={16} /> Add to gallery
            </>
          )}
        </Button>
      </div>
    </form>
  );
};

export default UploadForm;
