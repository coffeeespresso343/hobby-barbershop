export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
}

export interface GalleryItem {
  id: string;
  imageUrl: string | null;
  caption: string;
  alt: string;
}
