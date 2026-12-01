import type { Metadata } from "next";

import { ProjectForm } from "@/components/admin/ProjectForm";
import { SectionLabel } from "@/components/ui/primitives";
import { getCategories } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "مشروع جديد",
};

export default async function NewProjectPage() {
  await requireAdmin();
  const categories = await getCategories();

  return (
    <div className="space-y-8">
      <header>
        <SectionLabel>مشروع جديد</SectionLabel>
        <h1 className="text-3xl font-semibold tracking-wide">إنشاء مشروع</h1>
        <p className="mt-2 text-sm text-[var(--fg)]/55">
          أنشئ المشروع أولًا، ثم أضف الصور من قسم إدارة الصور.
        </p>
      </header>

      <div className="rounded-2xl border border-[var(--fg)]/10 bg-[var(--bg)]/50 p-6 sm:p-8">
        <ProjectForm categories={categories} />
      </div>
    </div>
  );
}
