import z from "zod";

export const galleryTextSchema = z.object({
  caption: z.string().trim().max(120, "Use 120 characters or fewer."),
  alt: z.string().trim().max(200, "Use 200 characters or fewer."),
  sortOrder: z
    .string()
    .trim()
    .regex(/^-?\d{1,6}$/, "Enter a number"),
  isPublished: z.boolean(),
});

export type GalleryTextValues = z.infer<typeof galleryTextSchema>;
