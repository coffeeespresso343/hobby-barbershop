import { useMutation, useQuery } from "@tanstack/react-query";
import { ADMIN_KEYS, useRefreshAfterWrite } from "../shared";
import { supabase } from "@/lib/supabase";
import { removeImage, uploadImage } from "@/lib/mediaUpload";

export interface AdminGalleryItem {
  id: string;
  imagePath: string;
  caption: string;
  alt: string;
  sortOrder: number;
  isPublished: boolean;
}

export function useAdminGallery() {
  return useQuery({
    queryKey: ADMIN_KEYS.gallery,
    queryFn: async (): Promise<AdminGalleryItem[]> => {
      const { data, error } = await supabase
        .from("gallery_items")
        .select("id, image_path, caption, alt, sort_order, is_published")
        .order("sort_order")
        .order("created_at", { ascending: false });

      if (error) throw error;

      return data.map((r) => ({
        id: r.id,
        imagePath: r.image_path,
        caption: r.caption,
        alt: r.alt,
        sortOrder: r.sort_order,
        isPublished: r.is_published,
      }));
    },
  });
}

export function useAddGalleryItem() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (vars: { file: File; caption: string; alt: string }) => {
      const path = await uploadImage("gallery", vars.file);
      const { error } = await supabase.from("gallery_items").insert({
        image_path: path,
        caption: vars.caption,
        alt: vars.alt,
      });
      if (error) {
        await removeImage(path);
        throw error;
      }
    },
    onSettled: refresh,
  });
}

export function useUpdateGalleryItem() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (vars: {
      id: string;
      caption: string;
      alt: string;
      sortOrder: number;
      isPublished: boolean;
    }) => {
      const { data, error } = await supabase
        .from("gallery_items")
        .update({
          caption: vars.caption,
          alt: vars.alt,
          sort_order: vars.sortOrder,
          is_published: vars.isPublished,
        })
        .eq("id", vars.id)
        .select("id");
      if (error) throw error;
      if (!data || data.length === 0) throw new Error("not_authorized");
    },
    onSettled: refresh,
  });
}

export function useDeleteGalleryItem() {
  const refresh = useRefreshAfterWrite();
  return useMutation({
    mutationFn: async (item: AdminGalleryItem) => {
      const { data, error } = await supabase
        .from("gallery_items")
        .delete()
        .eq("id", item.id)
        .select("id");
      if (error) throw error;
      if (!data || data.length === 0) throw new Error("not_autorized");
      await removeImage(item.imagePath);
    },
    onSettled: refresh,
  });
}
