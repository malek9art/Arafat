import { Suspense } from "react";

import { PortfolioGallery } from "@/components/site/PortfolioGallery";
import { SectionHeading, Spinner } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { T } from "@/components/site/T";
import { getCategories, getGalleryImages } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata = {
  title: "الأعمال",
  description:
    "معرض أعمال عرفات المقرعي في تصوير الفيديو: لقطات من الفعاليات والكواليس والاحتفالات والمؤتمرات، قابلة للتصفية والعرض بملء الشاشة.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage() {
  // نحمّل كل الصور المنشورة مرة واحدة؛ التصفية حسب التصنيف تتم فوريًا في المتصفح
  // (?category=…) فتبقى الصفحة ثابتة وسريعة ومخزّنة على الشبكة.
  const [allCategories, items] = await Promise.all([
    isSupabaseConfigured ? getCategories() : Promise.resolve([]),
    isSupabaseConfigured ? getGalleryImages() : Promise.resolve([]),
  ]);
  // إظهار التصنيفات التي تحتوي صورًا فقط (لا أزرار تقود لصفحة فارغة)
  const used = new Set(items.map((i) => i.project_category_slug).filter(Boolean));
  const categories = allCategories.filter((c) => used.has(c.slug));

  return (
    <div className="container-luxe pt-16 sm:pt-24">
      <Reveal>
        <header className="mb-16 max-w-3xl sm:mb-20">
          <SectionHeading
            as="h1"
            index="01"
            kicker={<T k="portfolio.kicker" />}
            title={<T k="portfolio.title" />}
          />
          <p className="mt-6 text-lg leading-[1.9] tracking-normal text-fg/60">
            <T k="portfolio.intro" />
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
