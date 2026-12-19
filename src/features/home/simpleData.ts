import type { GalleryItem, Service } from "@/types/content";

export const sampleServices: Service[] = [
  {
    id: "signature-cut",
    name: "Signature cut",
    description: "Consultation, a precise cut, hot towel and a clean finish",
    price: 5000,
    durationMinutes: 45,
  },
  {
    id: "fade-cut",
    name: "Fade cut",
    description: "Consultation, a precise cut, hot towel and a clean finish",

    price: 6000,
    durationMinutes: 60,
  },
  {
    id: "cut-and-wash",
    name: "Cut and wash",
    description: "Consultation, a precise cut, hot towel and a clean finish",
    price: 10000,
    durationMinutes: 70,
  },
];

export const sampleGallery: GalleryItem[] = [
  {
    id: "g1",
    imageUrl: null,
    caption: "Textured crop",
    alt: "A textured crop haircut",
  },
  {
    id: "g2",
    imageUrl: null,
    caption: "Clasic taper",
    alt: "A classic taper haircut",
  },
  {
    id: "g3",
    imageUrl: null,
    caption: "Skin fade",
    alt: "A skin fade haircut",
  },
  {
    id: "g4",
    imageUrl: null,
    caption: "Side part",
    alt: "A side part haircut",
  },
  {
    id: "g5",
    imageUrl: null,
    caption: "Hot towel shave",
    alt: "A hot towel shave",
  },
  {
    id: "g6",
    imageUrl: null,
    caption: "Beard line-up",
    alt: "A sharp beard line-up",
  },
];

export const sampleImags = {
  hero: null as string | null,
  about: null as string | null,
};
