import type { Metadata } from "next";

import { SiteSettingsForm } from "@/components/admin/SiteSettingsForm";
import { CategoryManager } from "@/components/admin/CategoryManager";
import { SocialLinksManager } from "@/components/admin/SocialLinksManager";
import { SectionLabel } from "@/components/ui/primitives";
import { getProfile, getCategories, getSocialLinks } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "محتوى الموقع",
};

export default async function AdminContentPage() {
  await requireAdmin();

  const [profile, categories, socialLinks] = await Promise.all([
    getProfile(),
    getCategories(),
    getSocialLinks(),
  ]);

  if (!profile) {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-wide">محتوى الموقع</h1>
        <p className="mt-2 text-sm text-[var(--fg)]/55">
          لم يتم العثور على بيانات الموقع. تأكد من تشغيل سكربت الإعداد
          (npm run db:setup).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      <header>
        <SectionLabel>الإدارة</SectionLabel>
        <h1 className="text-3xl font-semibold tracking-wide">محتوى الموقع</h1>
        <p className="mt-2 text-sm text-[var(--fg)]/55">
          عدّل الهوية، النصوص، التصنيفات، والروابط الاجتماعية — كل التغييرات
          تظهر فورًا على الموقع.
        </p>
      </header>

      <section className="rounded-2xl border border-[var(--fg)]/10 bg-[var(--bg)]/50 p-6 sm:p-8">
        <SiteSettingsForm profile={profile} />
      </section>

      <section className="space-y-6">
        <div>
          <SectionLabel>التصنيفات</SectionLabel>
          <h2 className="text-2xl font-medium tracking-wide">تصنيفات الأعمال</h2>
        </div>
        <CategoryManager categories={categories} />
      </section>

      <section className="space-y-6">
        <div>
          <SectionLabel>الروابط</SectionLabel>
          <h2 className="text-2xl font-medium tracking-wide">
            روابط التواصل الاجتماعي
          </h2>
        </div>
        <SocialLinksManager links={socialLinks} />
      </section>
    </div>
  );
}
