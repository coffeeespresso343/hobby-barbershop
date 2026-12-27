export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const EXTENTIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export type MediaFolder = "gallery" | "barbers" | "site";

export function validateImageFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!(file.type in EXTENTIONS)) return "Use a JPG, PNG, WebP or AVIF image.";
  if (file.size === 0) return "That file is empty";
  if (file.size > MAX_IMAGE_BYTES)
    return "The image is larger than 5 MB. Resize it and try again.";
  return null;
}

export function newMediaPath(
  folder: MediaFolder,
  mime: string,
  id: string = globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`,
): string {
  return `${folder}/${id}.${EXTENTIONS[mime] ?? "jpg"}`;
}
