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
    <div className="mx-auto max-w-4xl space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
            الإدارة
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg">
            المشاريع
          </h1>
          <p className="mt-2 text-sm text-fg/55">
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
        <div className="overflow-hidden rounded-2xl border border-fg/12">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-fg/12 bg-fg/[0.025] text-2xs uppercase tracking-widest text-fg/45">
                <th className="px-5 py-3.5 text-start font-medium">المشروع</th>
                <th className="px-5 py-3.5 text-start font-medium">التصنيف</th>
                <th className="hidden px-5 py-3.5 text-start font-medium sm:table-cell">
                  التاريخ
                </th>
                <th className="px-5 py-3.5 text-start font-medium">الحالة</th>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-fg/10">
              {projects.map((project) => (
                <tr key={project.id} className="transition hover:bg-fg/[0.02]">
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/projects/${project.id}`}
                      className="font-medium transition hover:text-accent"
                    >
                      {project.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-fg/40">
                      /{project.slug}
                    </p>
                  </td>
                  <td className="px-5 py-4 text-fg/70">
                    {catName(project.category_id)}
                  </td>
                  <td className="hidden px-5 py-4 text-fg/70 sm:table-cell">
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
        className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/55 transition hover:bg-fg/5 hover:text-accent"
      >
        <Pencil className="h-4 w-4" />
      </Link>
      {project.status === "published" && (
        <a
          href={`/portfolio/${project.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="عرض المشروع"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/55 transition hover:bg-fg/5 hover:text-accent"
        >
          <Eye className="h-4 w-4" />
        </a>
      )}
      <DeleteProjectButton projectId={project.id} title={project.title} />
    </>
  );
}
