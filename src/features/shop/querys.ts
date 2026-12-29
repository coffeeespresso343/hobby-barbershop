import { siteConfig } from "@/config/site";
import type { Database } from "@/types/database";
import { DEFAULT_CURRENCY } from "@/lib/format";
import { getMediaUrl } from "@/lib/media";
import { supabase } from "@/lib/supabase";
import type {
  BusinessHour,
  GalleryItem,
  Service,
  ShopInfo,
} from "@/types/content";
import { useQuery } from "@tanstack/react-query";

type Row<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export const queryKeys = {
  settings: ["shop", "settings"] as const,
  hours: ["shop", "hours"] as const,
  services: ["services"] as const,
  gallery: (limit?: number) => ["gallery", limit ?? "all"] as const,
  upcomingClosures: ["closures", "upcoming"] as const,
};

const SHOP_STALE_MS = 5 * 60_000;

function safeUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function toShopInfo(row: Row<"shop_settings">): ShopInfo {
  return {
    name: row.shop_name || siteConfig.name,
    city: row.city,
    addressLines: [row.address_line1, row.address_line2].filter(Boolean),
    phone: row.phone,
    email: row.email,
    tiktokUrl: safeUrl(row.tiktok_url),
    facebookUrl: safeUrl(row.facebook_url),
    telegramUrl: safeUrl(row.telegram_url),
    heroImageUrl: getMediaUrl(row.hero_image_path),
    aboutImageUrl: getMediaUrl(row.about_image_path),
    timezone: row.timezone,
    currency: row.currency || DEFAULT_CURRENCY,
    bookingWindowDays: row.booking_window_days,
    cancelCutoffMinutes: row.cancel_cutoff_minutes,
  };
}

export const fallbackShopInfo: ShopInfo = {
  name: siteConfig.name,
  city: "",
  addressLines: [],
  phone: "",
  email: "",
  tiktokUrl: null,
  facebookUrl: null,
  telegramUrl: null,
  heroImageUrl: null,
  aboutImageUrl: null,
  timezone: "UTC",
  currency: DEFAULT_CURRENCY,
  bookingWindowDays: 30,
  cancelCutoffMinutes: 120,
};

async function fetchShopInfo() {
  const { data, error } = await supabase
    .from("shop_settings")
    .select(
      "id,shop_name, city, address_line1, address_line2, phone, email, tiktok_url, facebook_url, telegram_url, hero_image_path, about_image_path, timezone, currency, booking_window_days, cancel_cutoff_minutes",
    )
    .maybeSingle();

  if (error) throw error;
  return data ? toShopInfo(data as Row<"shop_settings">) : null;
}

async function fetchBusinsessHour(): Promise<BusinessHour[]> {
  const { data, error } = await supabase
    .from("business_hours")
    .select("weekday, is_closed, opens_at, closes_at")
    .order("weekday");

  if (error) throw error;
  return data.map((row) => ({
    weekday: row.weekday,
    isClosed: row.is_closed,
    opensAt: row.opens_at,
    closesAt: row.closes_at,
  }));
}

async function fetchServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from("services")
    .select("id, name, description, price, duration_minutes")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");

  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    durationMinutes: row.duration_minutes,
  }));
}

async function fetchGallery(limit?: number): Promise<GalleryItem[]> {
  let query = supabase
    .from("gallery_items")
    .select("id, image_path, caption, alt")
    .eq("is_published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });

  if (limit) query = query.limit(limit);

  const { data, error } = await query;
  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    imageUrl: row.image_path,
    caption: row.caption,
    alt: row.alt || row.caption || "A haircut by Hobby Barbershop",
  }));
}

export const useShopSettings = () =>
  useQuery({
    queryKey: queryKeys.settings,
    queryFn: fetchShopInfo,
    staleTime: SHOP_STALE_MS,
  });

export const useBusinessHours = () =>
  useQuery({
    queryKey: queryKeys.hours,
    queryFn: fetchBusinsessHour,
    staleTime: SHOP_STALE_MS,
  });

export const useService = () =>
  useQuery({
    queryKey: queryKeys.services,
    queryFn: fetchServices,
  });

export const useGalleryItems = (limit?: number) =>
  useQuery({
    queryKey: queryKeys.gallery(limit),
    queryFn: () => fetchGallery(limit),
  });

export function useShopInfo(): ShopInfo {
  const { data } = useShopSettings();
  return data ?? fallbackShopInfo;
}

export const useCurrency = (): string => useShopInfo().currency;

export interface UpcomingClosure {
  startsOn: string;
  endsOn: string;
  reason: string;
}

/** Whole-shop closures that have not ended yet (holidays). Never barber days off. */
export function useUpcomingClosures() {
  return useQuery({
    queryKey: queryKeys.upcomingClosures,
    queryFn: async (): Promise<UpcomingClosure[]> => {
      const { data, error } = await supabase.rpc("get_upcoming_closures");
      if (error) throw error;
      return (data ?? []).map((row) => ({
        startsOn: row.starts_on,
        endsOn: row.ends_on,
        reason: row.reason,
      }));
    },
    staleTime: SHOP_STALE_MS,
  });
}
