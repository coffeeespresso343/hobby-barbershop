import { supabase } from "./supabase";

export const MEDIA_BUCKET = "media";

export function getMediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}
