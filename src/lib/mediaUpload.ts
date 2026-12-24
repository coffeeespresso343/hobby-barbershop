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
