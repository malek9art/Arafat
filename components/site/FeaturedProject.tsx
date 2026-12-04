import Link from "next/link";

import { cardImageUrl, imageSrcSet } from "@/lib/images";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import type { Category, Project } from "@/lib/types";

/**
 * مشروع قيادي بأسلوب تحريري: صورة كبيرة مدمجة مع كتلة نص منسّقة.
 */
export function FeaturedProject({
  project,
  category,
  index = "01",
}: {
  project: Project;
  category?: Category | null;
  index?: string;
}) {
  const cover = project.cover_image_path ?? "";

  return (
    <article className="group grid gap-8 lg:grid-cols-2 lg:gap-12 lg:items-end">
      {/* الصورة الكبيرة */}
      <Link
        href={`/portfolio/${project.slug}`}
        className="border-gradient group relative block overflow-hidden rounded-3xl bg-fg/[0.03] transition-all duration-500 ease-out hover:shadow-[0_30px_70px_-30px_rgba(0,0,0,0.5)]"
      >
        {cover ? (
          <>
            <img
              src={cardImageUrl(cover, 1400)}
              srcSet={imageSrcSet(cover)}
              sizes="(max-width: 1024px) 100vw, 50vw"
              alt={project.title}
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full object-cover transition duration-[1000ms] ease-out group-hover:scale-[1.03] sm:aspect-[5/4]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/30 to-transparent opacity-40" />
          </>
        ) : (
          <div className="flex aspect-[4/5] w-full items-center justify-center bg-fg/[0.04] sm:aspect-[5/4]">
            <span className="text-2xs uppercase tracking-[0.3em] text-fg/65">
              لا توجد صورة غلاف
            </span>
          </div>
        )}
      </Link>

      {/* كتلة النص */}
      <div className="flex flex-col gap-5 lg:pb-2">
        <div className="flex items-center gap-4">
          <span className="font-display text-sm text-accent">{index}</span>
          <span className="text-2xs font-medium uppercase tracking-widest text-fg/65">
            مشروع مختار
          </span>
        </div>

        {category && (
          <Link href={`/portfolio?category=${category.slug}`} className="self-start">
            <Badge tone="accent">{category.name}</Badge>
          </Link>
        )}

        <h2 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-fg sm:text-5xl">
          <Link href={`/portfolio/${project.slug}`} className="transition-colors hover:text-accent">
            {project.title}
          </Link>
        </h2>

        {project.description && (
          <p className="prose-luxe max-w-xl">{project.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-2 text-sm text-fg/65">
          {project.project_date && (
            <span>{formatDate(project.project_date)}</span>
          )}
          <span className="text-fg/25">·</span>
          <span>{project.slug}</span>
        </div>

        <div className="mt-3">
          <Link
            href={`/portfolio/${project.slug}`}
            className="link-underline inline-flex items-center gap-2 text-sm font-medium text-fg"
          >
            عرض المشروع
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
          </Link>
        </div>
      </div>
    </article>
  );
}
