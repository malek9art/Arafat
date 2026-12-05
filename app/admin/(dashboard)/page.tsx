import Link from "next/link";
import {
  FolderOpen,
  Image,
  MessageSquare,
  Eye,
  ArrowUpRight,
  CheckCircle2,
  Circle,
  Upload,
  PenSquare,
  ExternalLink,
  BellRing,
  MessageSquareQuote,
} from "lucide-react";

import { Badge, Card } from "@/components/ui/primitives";
import {
  getCategories,
  getDashboardStats,
  getRecentActivity,
  getSocialLinks,
  getApprovedTestimonials,
  getPendingTestimonialsCount,
} from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

export default async function AdminDashboard() {
  const profile = await requireAdmin();

  const [stats, activity, categories, socials, approvedTestimonials, pendingTestimonials] =
    await Promise.all([
      getDashboardStats(),
      getRecentActivity(6),
      getCategories().catch(() => []),
      getSocialLinks().catch(() => []),
      getApprovedTestimonials(1),
      getPendingTestimonialsCount(),
    ]);

  // قائمة جاهزية الموقع — مبنية على البيانات الفعلية فقط
  const serviceSlugs = ["events", "bts", "celebrations", "conferences"];
  const slugs = new Set(categories.map((c) => c.slug));
  const checklist = [
    {
      label: "مشروع منشور واحد على الأقل",
      done: stats.publishedProjects > 0,
      href: "/admin/projects/new",
    },
    { label: "صور مرفوعة للمعرض", done: stats.totalImages > 0, href: "/admin/images" },
    {
      label: "تصنيفات الخدمات الأربعة (events · bts · celebrations · conferences)",
      done: serviceSlugs.every((s) => slugs.has(s)),
      href: "/admin/content#categories",
    },
    {
      label: "صور واجهة الصفحة الرئيسية",
      done: (profile.hero_images?.length ?? 0) > 0,
      href: "/admin/content#hero",
    },
    { label: "الصورة الشخصية", done: Boolean(profile.portrait_path), href: "/admin/content" },
    { label: "النبذة التعريفية", done: Boolean(profile.bio?.trim()), href: "/admin/content" },
    {
      label: "رقم التواصل أو واتساب",
      done: Boolean(profile.contact_phone || profile.whatsapp_url),
      href: "/admin/content",
    },
    { label: "روابط التواصل الاجتماعي", done: socials.length > 0, href: "/admin/content#social" },
    { label: "رأي عميل منشور", done: approvedTestimonials.length > 0, href: "/admin/testimonials" },
  ];
  const doneCount = checklist.filter((c) => c.done).length;
  const progress = Math.round((doneCount / checklist.length) * 100);

  const quickActions = [
    { label: "مشروع جديد", href: "/admin/projects/new", icon: PenSquare },
    { label: "رفع صور لمشروع", href: "/admin/projects", icon: Upload },
    { label: "تعديل المحتوى", href: "/admin/content", icon: FolderOpen },
    { label: "عرض الموقع", href: "/", icon: ExternalLink, external: true },
  ];

  const cards = [
    {
      label: "إجمالي المشاريع",
      value: stats.totalProjects,
      hint: `منشورة: ${stats.publishedProjects} · مسودات: ${stats.draftProjects}`,
      icon: FolderOpen,
      href: "/admin/projects",
    },
    {
      label: "إجمالي الصور",
      value: stats.totalImages,
      hint: "صور مرفقة بالمشاريع",
      icon: Image,
      href: "/admin/images",
    },
    {
      label: "الرسائل الواردة",
      value: stats.totalMessages,
      hint: `جديدة: ${stats.newMessages}`,
      icon: MessageSquare,
      href: "/admin/messages",
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-12">
      {/* الترويجة */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
            لوحة المعلومات
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
            مرحبًا{profile.full_name ? `، ${profile.full_name}` : ""}
          </h1>
          <p className="mt-2 text-sm text-fg/55">
            ملخص سريع لحالة الموقع والمحتوى.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition hover:opacity-90"
        >
          مشروع جديد
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </header>

      {/* تنبيه الرسائل الجديدة */}
      {stats.newMessages > 0 && (
        <Link
          href="/admin/messages"
          className="flex items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-accent/10 px-5 py-4 text-sm transition hover:border-accent/60"
        >
          <span className="flex items-center gap-3 font-medium text-fg">
            <BellRing className="h-5 w-5 text-accent" aria-hidden />
            لديك {stats.newMessages} {stats.newMessages === 1 ? "رسالة جديدة" : "رسائل جديدة"} بانتظار الرد
          </span>
          <ArrowUpRight className="h-4 w-4 text-accent" aria-hidden />
        </Link>
      )}

      {/* تنبيه الآراء بانتظار المراجعة */}
      {pendingTestimonials > 0 && (
        <Link
          href="/admin/testimonials"
          className="flex items-center justify-between gap-4 rounded-2xl border border-accent/30 bg-accent/10 px-5 py-4 text-sm transition hover:border-accent/60"
        >
          <span className="flex items-center gap-3 font-medium text-fg">
            <MessageSquareQuote className="h-5 w-5 text-accent" aria-hidden />
            {pendingTestimonials === 1
              ? "رأي عميل جديد بانتظار موافقتك"
              : `${pendingTestimonials} آراء عملاء بانتظار موافقتك`}
          </span>
          <ArrowUpRight className="h-4 w-4 text-accent" aria-hidden />
        </Link>
      )}

      {/* الإحصائيات */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.label} href={card.href}>
            <Card className="group h-full p-6 transition-all duration-300 hover:border-accent/30">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-fg/12 text-accent transition-colors group-hover:border-accent/30">
                  <card.icon className="h-5 w-5" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-fg/25 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-accent" />
              </div>
              <p className="mt-5 font-display text-4xl font-semibold tracking-tight text-fg">
                {card.value}
              </p>
              <p className="mt-1 text-sm font-medium text-fg/80">
                {card.label}
              </p>
              <p className="mt-1 text-xs text-fg/45">{card.hint}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* إجراءات سريعة */}
      <nav aria-label="إجراءات سريعة" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {quickActions.map((a) => (
          <Link
            key={a.href + a.label}
            href={a.href}
            {...(a.external ? { target: "_blank", rel: "noopener" } : {})}
            className="flex flex-col items-center gap-2 rounded-2xl border border-fg/12 px-3 py-5 text-center text-sm text-fg/80 transition hover:border-accent/40 hover:text-fg"
          >
            <a.icon className="h-5 w-5 text-accent" aria-hidden />
            {a.label}
          </Link>
        ))}
      </nav>

      {/* جاهزية الموقع */}
      {doneCount < checklist.length && (
        <Card className="p-6 sm:p-8">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              جاهزية الموقع
            </h2>
            <span className="text-sm text-fg/60">
              {doneCount} من {checklist.length} مكتملة
            </span>
          </div>
          <p className="mb-5 text-sm text-fg/55">
            عناصر تحتاج إضافة محتوى حقيقي ليظهر الموقع بأفضل صورة.
          </p>
          <div
            className="mb-6 h-2 overflow-hidden rounded-full bg-fg/10"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="نسبة جاهزية الموقع"
          >
            <div className="h-full rounded-full bg-accent" style={{ width: `${progress}%` }} />
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {checklist.map((item) => (
              <li key={item.label}>
                {item.done ? (
                  <span className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm text-fg/45">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" aria-hidden />
                    <span className="line-through decoration-fg/30">{item.label}</span>
                    <span className="sr-only">(مكتمل)</span>
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm text-fg/85 transition hover:bg-fg/5"
                  >
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-fg/30" aria-hidden />
                    <span>{item.label}</span>
                    <span className="sr-only">(غير مكتمل — اضغط للإضافة)</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* أحدث التعديلات */}
      <Card className="p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            أحدث التعديلات
          </h2>
          <span className="text-xs text-fg/40">أحدث 6 تغييرات</span>
        </div>

        {activity.length === 0 ? (
          <p className="py-10 text-center text-sm text-fg/45">
            لا توجد تعديلات حديثة بعد.
          </p>
        ) : (
          <ul className="divide-y divide-fg/10">
            {activity.map((item) => (
              <li
                key={`${item.kind}-${item.id}`}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${{
                      project: "border-sky-500/25 text-sky-500",
                      message: "border-accent/25 text-accent",
                    }[item.kind]}`}
                  >
                    {item.kind === "project" ? (
                      <FolderOpen className="h-4 w-4" />
                    ) : (
                      <MessageSquare className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-fg">{item.title}</p>
                    <p className="text-xs text-fg/40">
                      {formatDateTime(item.updated_at)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Badge
                    tone={
                      item.kind === "project"
                        ? item.status === "published"
                          ? "green"
                          : "amber"
                        : item.status === "new"
                          ? "amber"
                          : item.status === "done"
                            ? "green"
                            : "blue"
                    }
                  >
                    {item.kind === "project"
                      ? item.status === "published"
                        ? "منشور"
                        : "مسودة"
                      : item.status === "new"
                        ? "جديدة"
                        : item.status === "following"
                          ? "قيد المتابعة"
                          : "مكتملة"}
                  </Badge>
                  {item.kind === "project" ? (
                    <Link
                      href={`/admin/projects/${item.id}`}
                      className="text-sm text-accent transition hover:text-accent-dark"
                    >
                      <Eye className="inline h-4 w-4" />
                    </Link>
                  ) : (
                    <Link
                      href={`/admin/messages/${item.id}`}
                      className="text-sm text-accent transition hover:text-accent-dark"
                    >
                      <Eye className="inline h-4 w-4" />
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
