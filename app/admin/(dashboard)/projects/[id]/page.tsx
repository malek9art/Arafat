import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ArrowLeft } from "lucide-react";

import { ProjectForm } from "@/components/admin/ProjectForm";
import { ImageManager } from "@/components/admin/ImageManager";
import { Badge } from "@/components/ui/primitives";
import {
  getProjectById,
  getImagesByProject,
  getCategories,
} from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "تعديل مشروع",
};

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const [project, images, categories] = await Promise.all([
    getProjectById(id),
    getImagesByProject(id),
    getCategories(),
  ]);

  if (!project) notFound();

  // تحديد صورة الغلاف الحالية من قائمة الصور (مقارنة بمسار التخزين)
  const coverImage = images.find(
    (img) => img.storage_path === project.cover_image_path
  );

  return (
    <div className="space-y-10">
      <header>
        <Link
          href="/admin/projects"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-fg/55 transition hover:text-accent"
        >
          <ArrowRight className="h-4 w-4" />
          رجوع إلى المشاريع
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
              تعديل مشروع
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg">
              {project.title}
            </h1>
            <div className="mt-3">
              <Badge
                tone={project.status === "published" ? "green" : "amber"}
              >
                {project.status === "published" ? "منشور" : "مسودة"}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        {/* تفاصيل المشروع */}
        <div className="rounded-2xl border border-fg/12 bg-bg/40 p-6 sm:p-8">
          <h2 className="mb-6 font-display text-lg font-semibold tracking-tight">
            بيانات المشروع
          </h2>
          <ProjectForm
            project={{
              id: project.id,
              title: project.title,
              slug: project.slug,
              description: project.description,
              category_id: project.category_id,
              project_date: project.project_date,
              status: project.status,
              sort_order: project.sort_order,
            }}
            categories={categories}
          />
        </div>

        {/* إدارة الصور */}
        <div className="space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold tracking-tight">
              معرض الصور
            </h2>
            <p className="mt-1 text-sm text-fg/55">
              ارفع الصور، رتبها بالسحب، وحدد صورة الغلاف.
            </p>
          </div>
          <ImageManager
            projectId={project.id}
            images={images}
            coverImageId={coverImage?.id ?? null}
            coverStoragePath={project.cover_image_path}
          />
        </div>
      </div>

      <div className="flex justify-start">
        <Link href="/admin/projects">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-fg/15 px-5 py-2.5 text-sm text-fg/70 transition hover:text-accent">
            <ArrowLeft className="h-4 w-4" />
            كل المشاريع
          </span>
        </Link>
      </div>
    </div>
  );
}
