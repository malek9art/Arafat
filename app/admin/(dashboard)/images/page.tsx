import Link from "next/link";
import { Trash2, FolderOpen } from "lucide-react";

import { Badge, Card, EmptyState } from "@/components/ui/primitives";
import { DeleteImageButton } from "@/components/admin/DeleteImageButton";
import { getAllImages, getAllProjectsForAdmin } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { cardImageUrl } from "@/lib/images";
import { formatDateTime } from "@/lib/utils";

export default async function AdminImagesPage() {
  await requireAdmin();

  const [images, projects] = await Promise.all([
    getAllImages(),
    getAllProjectsForAdmin(),
  ]);

  const projectById = new Map(projects.map((p) => [p.id, p]));

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-wide">إدارة الصور</h1>
        <p className="mt-2 text-sm text-[var(--fg)]/55">
          كل الصور المرتبطة بالمشاريع. التعديل والترتيب متاحان داخل صفحة كل
          مشروع.
        </p>
      </header>

      {images.length === 0 ? (
        <EmptyState
          title="لا توجد صور بعد"
          description="اذهب إلى أي مشروع وارفع صوره الأولى ليظهر المعرض."
        >
          <Link href="/admin/projects">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-medium text-ink-950">
              <FolderOpen className="h-4 w-4" />
              ذهاب إلى المشاريع
            </span>
          </Link>
        </EmptyState>
      ) : (
        <>
          {/* ملخص */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="p-5">
              <p className="text-3xl font-semibold">{images.length}</p>
              <p className="mt-1 text-sm text-[var(--fg)]/55">إجمالي الصور</p>
            </Card>
            <Card className="p-5">
              <p className="text-3xl font-semibold">
                {projects.length}
              </p>
              <p className="mt-1 text-sm text-[var(--fg)]/55">عدد المشاريع</p>
            </Card>
            <Card className="p-5">
              <p className="text-3xl font-semibold">
                {projects.filter((p) => p.status === "published").length}
              </p>
              <p className="mt-1 text-sm text-[var(--fg)]/55">مشاريع منشورة</p>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((img) => {
              const project = projectById.get(img.project_id);
              return (
                <div
                  key={img.id}
                  className="group overflow-hidden rounded-xl border border-[var(--fg)]/10 bg-[var(--bg)]/50"
                >
                  <div className="relative">
                    <img
                      src={cardImageUrl(img.storage_path, 500)}
                      alt={img.alt_text || img.title || ""}
                      loading="lazy"
                      decoding="async"
                      className="aspect-square w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950/80 to-transparent p-3">
                      {project && (
                        <Link
                          href={`/admin/projects/${project.id}`}
                          className="block truncate text-xs text-white/85 transition hover:text-accent-light"
                        >
                          {project.title}
                        </Link>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">
                        {img.title || img.original_name || "بدون عنوان"}
                      </p>
                      <p className="mt-0.5 text-2xs text-[var(--fg)]/40">
                        {formatDateTime(img.created_at)}
                      </p>
                    </div>
                    <DeleteImageButton
                      imageId={img.id}
                      storagePath={img.storage_path}
                      title={img.title || img.original_name || "الصورة"}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
