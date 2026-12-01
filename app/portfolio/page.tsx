import { Suspense } from "react";

import { PortfolioGallery } from "@/components/site/PortfolioGallery";
import { SectionLabel, Spinner } from "@/components/ui/primitives";
import { getCategories, getGalleryImages } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata = {
  title: "الأعمال",
};

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const categorySlug = category ?? undefined;

  const [categories, items] = await Promise.all([
    isSupabaseConfigured ? getCategories() : Promise.resolve([]),
    isSupabaseConfigured ? getGalleryImages(categorySlug) : Promise.resolve([]),
  ]);

  return (
    <div className="container-luxe py-16 sm:py-24">
      <header className="mb-12">
        <SectionLabel>المعرض</SectionLabel>
        <h1 className="text-4xl font-semibold tracking-wide sm:text-5xl">
          معرض الأعمال
        </h1>
        <p className="mt-4 max-w-2xl leading-relaxed text-[var(--fg)]/60">
          مجموعة منتقاة من الصور والمشاريع الفوتوغرافية. اضغط على أي صورة
          لعرضها بجودة عالية والتنقل بينها.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="flex items-center justify-center py-24">
            <Spinner className="h-8 w-8" />
          </div>
        }
      >
        <PortfolioGallery items={items} categories={categories} />
      </Suspense>
    </div>
  );
}
