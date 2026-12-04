import "server-only";

import type {
  Category,
  ContactMessage,
  Project,
  ProjectImage,
  Profile,
  SocialLink,
  Testimonial,
} from "./types";
import { createServiceClient } from "./supabase/server";

type DbError = { error: string };

function isDbError(e: unknown): e is DbError {
  return typeof e === "object" && e !== null && "error" in e;
}

/**
 * معالجة أخطاء سلسة للقراءات العامة.
 * إذا كان Supabase غير متاح مؤقتًا (اتصال محدود أو صيانة)، تُرجع القيمة
 * الفارغة بدلًا من إلقاء خطأ يُسقط الصفحة بـ 500. القراءة الفعلية تبقى
 * متصلة بقاعدتها عندما يكون الاتصال متاحًا.
 */
function isConnectionError(e: unknown): boolean {
  const msg = e instanceof Error ? e.message : String(e);
  return /fetch failed|network|ECONNREFUSED|ENOTFOUND|ETIMEDOUT|aborted|Failed to fetch/i.test(
    msg
  );
}

/* ----------------------------------------------------------------
 * المصور / إعدادات الموقع
 * ---------------------------------------------------------------- */

export async function getProfile(): Promise<Profile | null> {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Profile | null) ?? null;
  } catch (e) {
    if (isConnectionError(e)) return null;
    throw new Error(`getProfile: ${(e as Error).message}`);
  }
}

/* ----------------------------------------------------------------
 * التصنيفات
 * ---------------------------------------------------------------- */

export async function getCategories(): Promise<Category[]> {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as Category[];
  } catch (e) {
    if (isConnectionError(e)) return [];
    throw new Error(`getCategories: ${(e as Error).message}`);
  }
}

/* ----------------------------------------------------------------
 * المشاريع (المحتوى المنشور فقط للواجهة العامة)
 * ---------------------------------------------------------------- */

export async function getPublishedProjects(limit?: number): Promise<Project[]> {
  try {
    const supabase = await createServiceClient();
    let query = supabase
      .from("projects")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (limit) query = query.limit(limit);
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return (data ?? []) as Project[];
  } catch (e) {
    if (isConnectionError(e)) return [];
    throw new Error(`getPublishedProjects: ${(e as Error).message}`);
  }
}

export async function getAllProjectsForAdmin(): Promise<Project[]> {
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`getAllProjectsForAdmin: ${error.message}`);
  return (data ?? []) as Project[];
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    if (error) throw new Error(error.message);
    return (data as Project | null) ?? null;
  } catch (e) {
    if (isConnectionError(e)) return null;
    throw new Error(`getProjectBySlug: ${(e as Error).message}`);
  }
}

export async function getProjectById(id: string): Promise<Project | null> {
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`getProjectById: ${error.message}`);
  return (data as Project | null) ?? null;
}

/** مشروع مسبق ولاحق للانتقال بين المشاريع */
export interface ProjectSibling {
  id: string;
  title: string;
  slug: string;
}

export async function getSiblingProjects(
  id: string
): Promise<{ prev: ProjectSibling | null; next: ProjectSibling | null }> {
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("projects")
    .select("id, title, slug")
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });
  if (error) throw new Error(`getSiblingProjects: ${error.message}`);
  const all = (data ?? []) as ProjectSibling[];
  const idx = all.findIndex((p) => p.id === id);
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx >= 0 && idx < all.length - 1 ? all[idx + 1] : null,
  };
}

/* ----------------------------------------------------------------
 * الصور
 * ---------------------------------------------------------------- */

export async function getImagesByProject(projectId: string): Promise<ProjectImage[]> {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("images")
      .select("*")
      .eq("project_id", projectId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as ProjectImage[];
  } catch (e) {
    if (isConnectionError(e)) return [];
    throw new Error(`getImagesByProject: ${(e as Error).message}`);
  }
}

export async function getAllImages(): Promise<ProjectImage[]> {
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("images")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`getAllImages: ${error.message}`);
  return (data ?? []) as ProjectImage[];
}

/** صور المعرض العامة مع بيانات المشروع والتصنيف (للصفحة العامة) */
export interface GalleryItem extends ProjectImage {
  project_title: string;
  project_slug: string;
  project_category: string | null;
  project_category_slug: string | null;
}

export async function getGalleryImages(categorySlug?: string): Promise<GalleryItem[]> {
  try {
    const supabase = await createServiceClient();

    // 1) المشاريع المنشورة (مع تصنيفها)
    let projectsQuery = supabase
      .from("projects")
      .select("id, title, slug, category_id")
      .eq("status", "published");
    if (categorySlug) {
      const { data: cats } = await supabase
        .from("categories")
        .select("id, slug")
        .eq("slug", categorySlug);
      const catIds = (cats ?? []).map((c) => c.id);
      if (catIds.length === 0) return [];
      projectsQuery = projectsQuery.in("category_id", catIds);
    }
    const { data: projects } = await projectsQuery;
    if (!projects || projects.length === 0) return [];

    const projectIds = projects.map((p) => p.id);
    const slugById = new Map(projects.map((p) => [p.id, p.slug as string]));

    // 2) التصنيفات
    const { data: categories } = await supabase
      .from("categories")
      .select("id, name, slug");
    const catById = new Map((categories ?? []).map((c) => [c.id, c as Category]));

    // 3) الصور
    const { data: images, error } = await supabase
      .from("images")
      .select("*")
      .in("project_id", projectIds)
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);

    return (images ?? [])
      .map((img) => {
        const pid = slugById.get(img.project_id);
        const project = projects.find((p) => p.id === img.project_id);
        const cat = project?.category_id ? catById.get(project.category_id) : null;
        return {
          ...(img as ProjectImage),
          project_title: (projects.find((p) => p.id === img.project_id)?.title ?? "") as string,
          project_slug: pid ?? "",
          project_category: cat?.name ?? null,
          project_category_slug: cat?.slug ?? null,
        } as GalleryItem;
      })
      .sort((a, b) => {
        const s1 = a.project_slug.localeCompare(b.project_slug);
        return s1 !== 0 ? s1 : a.sort_order - b.sort_order;
      });
  } catch (e) {
    if (isConnectionError(e)) return [];
    throw new Error(`getGalleryImages: ${(e as Error).message}`);
  }
}

/* ----------------------------------------------------------------
 * الروابط الاجتماعية
 * ---------------------------------------------------------------- */

export async function getSocialLinks(): Promise<SocialLink[]> {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("social_links")
      .select("*")
      .order("sort_order", { ascending: true });
    if (error) throw new Error(error.message);
    return (data ?? []) as SocialLink[];
  } catch (e) {
    if (isConnectionError(e)) return [];
    throw new Error(`getSocialLinks: ${(e as Error).message}`);
  }
}

/* ----------------------------------------------------------------
 * الرسائل
 * ---------------------------------------------------------------- */

export async function getMessages(): Promise<ContactMessage[]> {
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`getMessages: ${error.message}`);
  return (data ?? []) as ContactMessage[];
}

export async function getMessageById(id: string): Promise<ContactMessage | null> {
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`getMessageById: ${error.message}`);
  return (data as ContactMessage | null) ?? null;
}

/* ----------------------------------------------------------------
 * الإحصائيات (لوحة المعلومات)
 * ---------------------------------------------------------------- */

export async function getDashboardStats() {
  const supabase = await createServiceClient();

  const [projects, images, messages] = await Promise.all([
    supabase.from("projects").select("id, status", { count: "exact" }).then(
      (r) => r.data ?? []
    ),
    supabase.from("images").select("id").then((r) => r.data ?? []),
    supabase.from("contact_messages").select("id, status").then((r) => r.data ?? []),
  ]);

  const published = projects.filter((p) => p.status === "published").length;

  return {
    totalProjects: projects.length,
    publishedProjects: published,
    draftProjects: projects.length - published,
    totalImages: images.length,
    totalMessages: messages.length,
    newMessages: messages.filter((m) => m.status === "new").length,
  };
}

/* ----------------------------------------------------------------
 * آراء العملاء
 * ---------------------------------------------------------------- */

const TESTIMONIAL_COLUMNS =
  "id, name, event_type, rating, message, status, featured, source, approved_at, created_at, updated_at";

/** الآراء المعتمدة للعرض العام (المميّزة أولًا ثم الأحدث) */
export async function getApprovedTestimonials(limit = 9): Promise<Testimonial[]> {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from("testimonials")
      .select(TESTIMONIAL_COLUMNS)
      .eq("status", "approved")
      .order("featured", { ascending: false })
      .order("approved_at", { ascending: false, nullsFirst: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return (data ?? []) as Testimonial[];
  } catch (e) {
    // الجدول غير موجود بعد أو انقطاع مؤقت — لا نُسقط الصفحة الرئيسية
    console.error("getApprovedTestimonials:", (e as Error).message);
    return [];
  }
}

export async function getTestimonialsForAdmin(): Promise<Testimonial[]> {
  const supabase = await createServiceClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select(TESTIMONIAL_COLUMNS)
    .order("created_at", { ascending: false });
  if (error) {
    console.error("getTestimonialsForAdmin:", error.message);
    return [];
  }
  return (data ?? []) as Testimonial[];
}

export async function getPendingTestimonialsCount(): Promise<number> {
  try {
    const supabase = await createServiceClient();
    const { count } = await supabase
      .from("testimonials")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending");
    return count ?? 0;
  } catch {
    return 0;
  }
}

/** عدد الرسائل الجديدة (لشارة القائمة الجانبية) */
export async function getNewMessagesCount(): Promise<number> {
  try {
    const supabase = await createServiceClient();
    const { count } = await supabase
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("status", "new");
    return count ?? 0;
  } catch {
    return 0;
  }
}

/** أحدث التعديلات (مشاريع + رسائل) للوحة المعلومات */
export async function getRecentActivity(limit = 6) {
  const supabase = await createServiceClient();
  const [recentProjects, recentMessages] = await Promise.all([
    supabase
      .from("projects")
      .select("id, title, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(limit),
    supabase
      .from("contact_messages")
      .select("id, name, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(limit),
  ]);

  const items = [
    ...(recentProjects.data ?? []).map((p) => ({
      kind: "project" as const,
      id: p.id,
      title: p.title,
      status: p.status,
      updated_at: p.updated_at,
    })),
    ...(recentMessages.data ?? []).map((m) => ({
      kind: "message" as const,
      id: m.id,
      title: m.name,
      status: m.status,
      updated_at: m.updated_at,
    })),
  ]
    .sort((a, b) => (a.updated_at < b.updated_at ? 1 : -1))
    .slice(0, limit);

  return items;
}

export { isDbError };
