import {
  newMediaPath,
  validateImageFile,
  type MediaFolder,
} from "./imageRules";
import { MEDIA_BUCKET } from "./media";
import { supabase } from "./supabase";

export {
  MAX_IMAGE_BYTES,
  newMediaPath,
  validateImageFile,
} from "@/lib/imageRules";

export type { MediaFolder } from "@/lib/imageRules";

export async function prepareImage(file: File): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Couldn't read this photo. Please choose a JPG or PNG.");
  }

  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob) throw new Error("Couldn't convert this photo to JPG.");

  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export async function uploadImage(
  folder: MediaFolder,
  file: File,
): Promise<string> {
  const problem = validateImageFile(file);
  if (problem) throw new Error(problem);

  const path = newMediaPath(folder, file.type);
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      cacheControl: "31536000",
      upsert: false,
    });

  if (error) throw error;
  return path;
}

export async function removeImage(
  path: string | null | undefined,
): Promise<void> {
  if (!path) return;
  await supabase.storage
    .from(MEDIA_BUCKET)
    .remove([path])
    .catch(() => undefined);
}
