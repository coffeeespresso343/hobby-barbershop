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

export interface BusinessHour {
  weekday: number; // 0 = Sun, ... , 6 = Sat
  isClosed: boolean;
  opensAt: string;
  closesAt: string;
}

export interface ShopInfo {
  name: string;
  city: string;
  addressLines: string[];
  phone: string;
  email: string;
  facebookUrl: string | null;
  tiktokUrl: string | null;
  telegramUrl: string | null;
  heroImageUrl: string | null;
  aboutImageUrl: string | null;
  timezone: string;
  currency: string;
  bookingWindowDays: number;

  /**
   * Customers can cancel online until this many minutes before the start.
   */
  cancelCutoffMinutes: number;
}

export interface Barber {
  id: string;
  name: string;
  bio: string;
  photoUrl: string | null;
  isOwner: boolean;
}
