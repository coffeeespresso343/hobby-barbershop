export interface OpeningHours {
  days: string;
  hours: string;
}

export interface SocialLink {
  label: string;
  href: string;
}

export interface SiteConfig {
  name: string;
  shortName: string;
  city: string;
  addressLines: string[];
  phone: string;
  email: string;
  openDays: string;
  hours: OpeningHours[];
  social: SocialLink[];
}

export const siteConfig: SiteConfig = {
  name: "Hobby Barbershop",
  shortName: "Hobby",
  city: "South Dagon Tsp., Yangon",
  addressLines: ["No-123, Si Pan Road", "Kone Pa Day Thar Bus Stop"],
  phone: "09-688499217",
  email: "phyosanlin146283@gamil.com",
  openDays: "Every days open",
  hours: [
    { days: "Monday to Friday", hours: "8:30 AM to 8:00 PM" },
    { days: "Saturday", hours: "8:00 AM to 8:30 PM" },
    { days: "Sunday", hours: "8:00 AM to 8:45 PM" },
  ],
  social: [
    { label: "Facebook", href: "https:facebook.com/" },
    { label: "TikTok", href: "https:tiktok.com/" },
  ],
};

export interface NavItems {
  to: string;
  label: string;
}

export const navItems: NavItems[] = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/gallery", label: "Gallery" },
  { to: "/visit", label: "Visit" },
];
