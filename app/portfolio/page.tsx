import { Suspense } from "react";

import { PortfolioGallery } from "@/components/site/PortfolioGallery";
import { SectionHeading, Spinner } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { getCategories, getGalleryImages } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata = {
  title: "الأعمال",
  description:
    "معرض أعمال عرفات المقرعي: صور فعاليات وكواليس واحتفالات ومؤتمرات، قابلة للتصفية والعرض بملء الشاشة.",
  alternates: { canonical: "/portfolio" },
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
    <div className="container-luxe pt-16 sm:pt-24">
      <Reveal>
        <header className="mb-16 max-w-3xl sm:mb-20">
          <SectionHeading as="h1" index="01" kicker="المعرض" title="أعمال فوتوغرافية" />
          <p className="mt-6 text-lg leading-[1.9] tracking-normal text-fg/60">
            مجموعة منتقاة من الصور والمشاريع الفوتوغرافية. اضغط على أي صورة لعرضها
            بجودة عالية والتنقل بينها بسلاسة.
          </p>
        </header>
      </Reveal>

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
