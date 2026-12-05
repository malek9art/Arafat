import type { Metadata } from "next";
import Link from "next/link";
import { Type } from "lucide-react";

import { SiteSettingsForm } from "@/components/admin/SiteSettingsForm";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { SocialLinksManager } from "@/components/admin/SocialLinksManager";
import { getProfile, getCategories, getSocialLinks, getAllImages, getAllProjectsForAdmin } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "محتوى الموقع",
};

export default async function AdminContentPage() {
  await requireAdmin();

  const [profile, categories, socialLinks, images, projects] = await Promise.all([
    getProfile(),
    getCategories(),
    getSocialLinks(),
    getAllImages(),
    getAllProjectsForAdmin(),
  ]);
  const titleById = new Map(projects.map((p) => [p.id, p.title]));
  const heroOptions = images.slice(0, 120).map((img) => ({
    storage_path: img.storage_path,
    label: img.title || img.alt_text || titleById.get(img.project_id) || "صورة",
  }));

  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl">
        <h1 className="font-display text-3xl font-semibold tracking-tight">
          محتوى الموقع
        </h1>
        <p className="mt-2 text-sm text-fg/55">
          لم يتم العثور على بيانات الموقع. تأكد من تشغيل سكربت الإعداد
          (npm run db:setup).
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-12">
      <header>
        <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
          الإدارة
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg">
          محتوى الموقع
        </h1>
        <p className="mt-2 text-sm text-fg/55">
          عدّل الهوية، النصوص، التصنيفات، والروابط الاجتماعية — كل التغييرات تظهر
          فورًا على الموقع.
        </p>
        {/* تنقّل سريع بين أقسام الصفحة */}
        <nav aria-label="أقسام الصفحة" className="mt-6 flex flex-wrap gap-2">
          {[
            ["#identity", "الهوية"],
            ["#portrait", "الصورة الشخصية"],
            ["#pages", "النبذة والخدمات"],
            ["#contact", "التواصل وواتساب"],
            ["#hero", "واجهة الرئيسية"],
            ["#categories", "التصنيفات"],
            ["#social", "الروابط الاجتماعية"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-full border border-fg/15 px-3.5 py-1.5 text-xs text-fg/70 transition hover:border-accent/50 hover:text-accent"
            >
              {label}
            </a>
          ))}
          <Link
            href="/admin/texts"
            className="inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-3.5 py-1.5 text-xs font-medium text-accent transition hover:bg-accent/20"
          >
            <Type aria-hidden className="h-3.5 w-3.5" />
            عناوين الأقسام والأزرار ← نصوص الموقع
          </Link>
        </nav>
      </header>

      <section className="rounded-2xl border border-fg/12 bg-bg/40 p-6 sm:p-8">
        <SiteSettingsForm profile={profile} heroOptions={heroOptions} />
      </section>

      <section id="categories" className="scroll-mt-24 space-y-6">
        <div>
          <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
            التصنيفات
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
            تصنيفات الأعمال
          </h2>
        </div>
        <CategoryManager categories={categories} />
      </section>

      <section id="social" className="scroll-mt-24 space-y-6">
        <div>
          <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
            الروابط
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
            روابط التواصل الاجتماعي
          </h2>
        </div>
        <SocialLinksManager links={socialLinks} />
      </section>
    </div>
  );
}
