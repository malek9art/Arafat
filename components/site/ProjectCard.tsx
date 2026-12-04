import Link from "next/link";

import { cardImageUrl, imageSrcSet } from "@/lib/images";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import type { Category, Project } from "@/lib/types";

type ProjectCardVariant = "default" | "wide" | "compact";

export function ProjectCard({
  project,
  category,
  variant = "default",
}: {
  project: Project;
  category?: Category | null;
  variant?: ProjectCardVariant;
}) {
  const cover = project.cover_image_path ?? "";

  const aspect =
    variant === "wide"
      ? "aspect-[16/10]"
      : variant === "compact"
        ? "aspect-[4/5]"
        : "aspect-[5/4]";

  const imageClass =
    variant === "wide" ? "aspect-[16/10]" : aspect;

  return (
    <Link
      href={`/portfolio/${project.slug}`}
      className="group relative block overflow-hidden rounded-2xl bg-fg/[0.03] transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_24px_60px_-24px_rgba(0,0,0,0.5)] border-gradient"
    >
      {cover ? (
        <div className="relative overflow-hidden">
          <img
            src={cardImageUrl(cover, variant === "compact" ? 700 : 1100)}
            srcSet={imageSrcSet(cover)}
            sizes="(max-width: 640px) 100vw, 50vw"
            alt={project.title}
            loading="lazy"
            decoding="async"
            className={`${imageClass} w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.05]`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-ink-950/10 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-95" />
        </div>
      ) : (
        <div className={`flex ${imageClass} w-full items-center justify-center bg-fg/[0.04]`}>
          <span className="text-2xs uppercase tracking-[0.3em] text-fg/65">
            لا توجد صورة غلاف
          </span>
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
        {category && (
          <Badge tone="accent" className="mb-3">
            {category.name}
          </Badge>
        )}
        <h3 className="font-display text-xl font-semibold leading-snug text-white sm:text-2xl">
          {project.title}
        </h3>
        {variant !== "compact" && (
          <p className="mt-2 text-sm text-white/65">
            {project.project_date ? formatDate(project.project_date) : "تصوير فوتوغرافي"}
          </p>
        )}
        <div className="mt-4 flex items-center gap-2 text-sm text-accent-light opacity-0 transition-all duration-500 group-hover:opacity-100">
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
