"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { MasonryGallery } from "./MasonryGallery";
import { SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { useI18n } from "./i18n";
import { cn } from "@/lib/utils";
import type { GalleryItem } from "@/lib/db";

interface FeaturedGalleryProps {
  items: GalleryItem[];
  categories: { id: string; name: string; slug: string }[];
  limit?: number;
}

export function FeaturedGallery({
  items,
  categories,
  limit = 12,
}: FeaturedGalleryProps) {
  const { t } = useI18n();
  const [active, setActive] = React.useState<string>("");

  const filtered = React.useMemo(() => {
    const list = active
      ? items.filter((i) => i.project_category_slug === active)
      : items;
    return list.slice(0, limit);
  }, [items, active, limit]);

  return (
    <section id="work" className="container-luxe py-22 sm:py-28">
      <Reveal>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            index="02"
            kicker={t("feat.kicker")}
            title={t("feat.title")}
          />
          <Link
            href="/portfolio"
            className="link-underline inline-flex items-center gap-2 text-sm font-medium text-fg"
          >
            {t("feat.viewAll")}
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </div>
        <p className="mb-10 max-w-2xl prose-luxe">{t("feat.intro")}</p>
      </Reveal>

      {/* شريط التصفية */}
      {categories.length > 0 && (
        <div className="no-scrollbar mb-10 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActive("")}
            aria-pressed={active === ""}
            className={cn(
              "shrink-0 rounded-full border px-5 py-2 text-sm tracking-wide transition-colors",
              active === ""
                ? "border-fg bg-fg text-bg"
                : "border-fg/15 text-fg/65 hover:border-fg/40"
            )}
          >
            {t("feat.all")}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActive(cat.slug)}
              aria-pressed={active === cat.slug}
              className={cn(
                "shrink-0 rounded-full border px-5 py-2 text-sm tracking-wide transition-colors",
                active === cat.slug
                  ? "border-fg bg-fg text-bg"
                  : "border-fg/15 text-fg/65 hover:border-fg/40"
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-fg/18 px-6 py-20 text-center">
          <p className="font-display text-xl font-semibold tracking-tight text-fg">
            {t("feat.empty")}
          </p>
        </div>
      ) : (
        <MasonryGallery
          images={filtered}
          emptyTitle={t("feat.empty")}
          emptyDescription={t("feat.intro")}
        />
      )}
    </section>
  );
}
