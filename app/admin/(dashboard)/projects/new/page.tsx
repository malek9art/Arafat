import type { Metadata } from "next";

import { ProjectForm } from "@/components/admin/ProjectForm";
import { getCategories } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "مشروع جديد",
};

export default async function NewProjectPage() {
  await requireAdmin();
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
          مشروع جديد
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg">
          إنشاء مشروع
        </h1>
        <p className="mt-2 text-sm text-fg/55">
          أنشئ المشروع أولًا، ثم أضف الصور من قسم إدارة الصور.
        </p>
      </header>

      <div className="rounded-2xl border border-fg/12 bg-bg/40 p-6 sm:p-8">
        <ProjectForm categories={categories} />
      </div>
    </div>
  );
}
