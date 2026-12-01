import Link from "next/link";
import { Plus, Pencil, Trash2, Eye, FolderOpen } from "lucide-react";

import { Badge, Button, Card, EmptyState, Spinner } from "@/components/ui/primitives";
import { DeleteProjectButton } from "@/components/admin/DeleteProjectButton";
import {
  getAllProjectsForAdmin,
  getCategories,
} from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import type { Project } from "@/lib/types";

export default async function AdminProjectsPage() {
  const profile = await requireAdmin();
  void profile;

  const [projects, categories] = await Promise.all([
    getAllProjectsForAdmin(),
    getCategories(),
  ]);

  const catName = (id: string | null) =>
    categories.find((c) => c.id === id)?.name ?? "—";

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-wide">المشاريع</h1>
          <p className="mt-2 text-sm text-[var(--fg)]/55">
            أنشئ المشاريع، أضف الصور، وانشرها أو أخفِها حسب الحاجة.
          </p>
        </div>
        <Link href="/admin/projects/new">
          <Button variant="gold">
            <Plus className="h-4 w-4" />
            مشروع جديد
          </Button>
        </Link>
      </header>

      {projects.length === 0 ? (
        <EmptyState
          title="لا توجد مشاريع بعد"
          description="أنشئ أول مشروع فوتوغرافي ليكون معروضًا في المعرض."
        >
          <Link href="/admin/projects/new">
            <Button variant="gold">
              <Plus className="h-4 w-4" />
              إنشاء مشروع
            </Button>
          </Link>
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--fg)]/10">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--fg)]/10 bg-[var(--fg)]/[0.03] text-2xs uppercase tracking-[0.2em] text-[var(--fg)]/45">
                <th className="px-5 py-3.5 text-start font-medium">المشروع</th>
                <th className="px-5 py-3.5 text-start font-medium">التصنيف</th>
                <th className="hidden px-5 py-3.5 text-start font-medium sm:table-cell">
                  التاريخ
                </th>
                <th className="px-5 py-3.5 text-start font-medium">الحالة</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--fg)]/8">
              {projects.map((project) => (
                <tr key={project.id} className="transition hover:bg-[var(--fg)]/[0.02]">
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/projects/${project.id}`}
                      className="font-medium transition hover:text-accent"
                    >
                      {project.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-[var(--fg)]/40">
                      /{project.slug}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-[var(--fg)]/70">
                    {catName(project.category_id)}
                  </td>
                  <td className="hidden px-5 py-4 text-[var(--fg)]/70 sm:table-cell">
                    {project.project_date ? formatDate(project.project_date) : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      tone={project.status === "published" ? "green" : "amber"}
                    >
                      {project.status === "published" ? "منشور" : "مسودة"}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <ProjectRowActions project={project} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function ProjectRowActions({ project }: { project: Project }) {
  return (
    <>
      <Link
        href={`/admin/projects/${project.id}`}
        aria-label="تعديل المشروع"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--fg)]/55 transition hover:bg-[var(--fg)]/5 hover:text-accent"
      >
        <Pencil className="h-4 w-4" />
      </Link>
      {project.status === "published" && (
        <a
          href={`/portfolio/${project.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="عرض المشروع"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--fg)]/55 transition hover:bg-[var(--fg)]/5 hover:text-accent"
        >
          <Eye className="h-4 w-4" />
        </a>
      )}
      <DeleteProjectButton projectId={project.id} title={project.title} />
    </>
  );
}
