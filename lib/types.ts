import type { SiteTexts } from "./i18n-dict";

export type ProjectStatus = "published" | "draft";
export type MessageStatus = "new" | "following" | "done";

export interface Profile {
  id: string;
  full_name: string;
  professional_title: string;
  tagline: string | null;
  intro_home: string | null;
  bio: string | null;
  philosophy: string | null;
  services: string[];
  experience: string[];
  portrait_path: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  whatsapp_url: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  hero_images: string[];
  /** نصوص الواجهة المعدّلة من لوحة التحكم ({ ar: {...}, en: {...} }) */
  site_texts?: SiteTexts | null;
  role: "admin";
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  category_id: string | null;
  cover_image_path: string | null;
  project_date: string | null;
  status: ProjectStatus;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectImage {
  id: string;
  project_id: string;
  storage_path: string;
  original_name: string | null;
  title: string | null;
  description: string | null;
  alt_text: string | null;
  width: number | null;
  height: number | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  service_type: string | null;
  event_date?: string | null;
  event_location?: string | null;
  message: string;
  status: MessageStatus;
  ip_address: string | null;
  user_agent: string | null;
  honeypot: string | null;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectWithMeta extends Project {
  category?: Category | null;
  image_count?: number;
}

/** المشاريع مع صورت الغلاف وتصنيفها (استعلام موحد للواجهة الأمامية) */
export interface ProjectWithCover extends Project {
  category: Category | null;
  cover_image_path: string | null;
  image_count: number;
}

export type TestimonialStatus = "pending" | "approved" | "rejected";

export interface Testimonial {
  id: string;
  name: string;
  event_type: string | null;
  rating: number;
  message: string;
  status: TestimonialStatus;
  featured: boolean;
  source: "visitor" | "admin";
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}
