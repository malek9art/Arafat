import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { SiteTextsEditor } from "@/components/admin/SiteTextsEditor";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "نصوص الموقع",
};

export default async function AdminTextsPage() {
  const profile = await requireAdmin();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">الإدارة</p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg">نصوص الموقع</h1>
        <p className="mt-2 text-sm leading-relaxed text-fg/55">
          عدّل عناوين الأقسام والأوصاف والأزرار في كل صفحات الموقع، مثل عنوان «الحكاية خلف العدسة»
          والخدمات وخطوات الحجز. اترك أي حقل كما هو لاستخدام النص الافتراضي.
        </p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs">
          <Link href="/admin/content" className="text-accent hover:underline">
            الاسم والمسمى المهني والنبذة والصور ← محتوى الموقع
          </Link>
          <a href="/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-fg/55 hover:text-fg">
            معاينة الموقع
            <ExternalLink aria-hidden className="h-3 w-3" />
          </a>
        </p>
      </header>

      <SiteTextsEditor initial={profile.site_texts ?? null} />
    </div>
  );
}
