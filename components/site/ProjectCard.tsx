import Link from "next/link";

import { cardImageUrl } from "@/lib/images";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import type { Category, Project } from "@/lib/types";

export function ProjectCard({
  project,
  category,
}: {
  project: Project;
  category?: Category | null;
}) {
  const cover = project.cover_image_path ?? "";

  return (
    <Link
      href={`/portfolio/${project.slug}`}
      className="group relative block overflow-hidden rounded-2xl border border-[var(--fg)]/10 bg-[var(--fg)]/5"
    >
      {cover ? (
        <div className="relative overflow-hidden">
          <img
            src={cardImageUrl(cover, 900)}
            alt={project.title}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full object-cover transition duration-700 ease-out group-hover:scale-[1.05]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/75 via-ink-950/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-95" />
        </div>
      ) : (
        <div className="flex aspect-[4/3] w-full items-center justify-center bg-[var(--fg)]/8">
          <span className="text-2xs uppercase tracking-[0.3em] text-[var(--fg)]/40">
            لا توجد صورة غلاف
          </span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
        {category && (
          <Badge tone="accent" className="mb-3">
            {category.name}
          </Badge>
        )}
        <h3 className="text-lg font-medium leading-snug text-white sm:text-xl">
          {project.title}
        </h3>
        <p className="mt-1.5 text-xs text-white/55">
          {project.project_date ? formatDate(project.project_date) : "تصوير فوتوغرافي"}
        </p>
        <div className="mt-3 flex items-center gap-2 text-sm text-accent-light opacity-0 transition-all duration-400 group-hover:opacity-100">
          <span>عرض المشروع</span>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform duration-300 group-hover:translate-x-1"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </div>
      </div>
    </Link>
  );
}
