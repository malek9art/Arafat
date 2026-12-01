"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { MasonryGallery } from "./MasonryGallery";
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
  const router = useRouter();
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
    router.push(`/portfolio?${next.toString()}`, { scroll: false });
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
    <div className="space-y-20">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setCategory("")}
          className={cn(
            "rounded-full border px-5 py-2 text-sm transition",
            !activeCategory
              ? "border-accent bg-accent/10 text-accent"
              : "border-[var(--fg)]/15 text-[var(--fg)]/65 hover:border-[var(--fg)]/40"
          )}
        >
          الكل
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.slug)}
            className={cn(
              "rounded-full border px-5 py-2 text-sm transition",
              activeCategory === cat.slug
                ? "border-accent bg-accent/10 text-accent"
                : "border-[var(--fg)]/15 text-[var(--fg)]/65 hover:border-[var(--fg)]/40"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {byProject.length === 0 ? (
        <MasonryGallery images={[]} emptyTitle="لا توجد أعمال في هذا التصنيف" />
      ) : (
        byProject.map((project) => (
          <section key={project.slug}>
            <div className="mb-8 flex items-center gap-4">
              <span className="h-px flex-1 bg-[var(--fg)]/10" />
              <h2 className="text-xl font-medium tracking-wide sm:text-2xl">
                {project.title}
              </h2>
              {project.category && (
                <span className="text-sm text-[var(--fg)]/45">{project.category}</span>
              )}
              <span className="h-px flex-1 bg-[var(--fg)]/10" />
            </div>
            <MasonryGallery images={project.images} />
          </section>
        ))
      )}
    </div>
  );
}
