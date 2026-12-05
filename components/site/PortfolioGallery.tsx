"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { MasonryGallery } from "./MasonryGallery";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";
import type { ProjectImage } from "@/lib/types";

import type { GalleryItem } from "@/lib/db";

export function PortfolioGallery({
  items,
  categories,
}: {
  items: GalleryItem[];
  categories: { id: string; name: string; slug: string }[];
}) {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";

  const filtered = React.useMemo(() => {
    if (!activeCategory) return items;
    return items.filter(
      (i) =>
        i.project_category_slug === activeCategory ||
        (i.project_slug === activeCategory && !i.project_category_slug)
    );
  }, [items, activeCategory]);

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(searchParams.toString());
    if (slug) next.set("category", slug);
    else next.delete("category");
    const qs = next.toString();
    // تحديث الرابط دون طلب جديد من الخادم (Next.js يزامن useSearchParams)
    window.history.pushState(null, "", qs ? `/portfolio?${qs}` : "/portfolio");
  };

  // تجميع الصور حسب المشروع لعرض المعرض
  const byProject = React.useMemo(() => {
    const map = new Map<string, GalleryItem[]>();
    for (const item of filtered) {
      const list = map.get(item.project_slug) ?? [];
      list.push(item);
      map.set(item.project_slug, list);
    }
    return Array.from(map.entries()).map(([slug, imgs]) => ({
      slug,
      title: imgs[0].project_title,
      category: imgs[0].project_category,
      images: imgs as ProjectImage[],
    }));
  }, [filtered]);

  return (
    <div className="space-y-22 lg:space-y-26">
      {/* شريط التصنيفات التحريري */}
      <div className="sticky top-[4.5rem] z-20 -mx-5 mb-4 border-b border-fg/12 bg-bg/90 px-5 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8 sm:top-20 lg:-mx-12 lg:px-12">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setCategory("")}
            aria-pressed={!activeCategory}
            className={cn(
              "shrink-0 rounded-full border px-5 py-2 text-sm tracking-wide transition-colors",
              !activeCategory
                ? "border-fg bg-fg text-bg"
                : "border-fg/15 text-fg/65 hover:border-fg/40"
            )}
          >
            الكل
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.slug)}
              aria-pressed={activeCategory === cat.slug}
              className={cn(
                "shrink-0 rounded-full border px-5 py-2 text-sm tracking-wide transition-colors",
                activeCategory === cat.slug
                  ? "border-fg bg-fg text-bg"
                  : "border-fg/15 text-fg/65 hover:border-fg/40"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {byProject.length === 0 ? (
        <MasonryGallery
          images={[]}
          emptyTitle="لا توجد أعمال في هذا التصنيف"
          emptyDescription="جرّب اختيار تصنيف آخر، أو راجع المعرض الكامل."
        />
      ) : (
        byProject.map((project, i) => (
          <section key={project.slug}>
            <Reveal variant="up">
              {/* رأس تحريري للمشروع */}
              <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
              <div className="flex items-baseline gap-5">
                <span className="font-display text-sm text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
                  {project.title}
                </h2>
              </div>
              <div className="flex items-center gap-4">
                {project.category && (
                  <span className="text-sm text-fg/65">{project.category}</span>
                )}
                <span className="text-sm text-fg/65">
                  {project.images.length} صورة
                </span>
                <Link
                  href={`/portfolio/${project.slug}`}
                  className="link-underline inline-flex items-center gap-2 text-sm font-medium text-fg"
                >
                    عرض المشروع
                  </Link>
              </div>
              </div>
            </Reveal>
            <MasonryGallery images={project.images} />
          </section>
        ))
      )}
    </div>
  );
}
