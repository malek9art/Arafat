import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, CalendarDays, Folder } from "lucide-react";

import { MasonryGallery } from "@/components/site/MasonryGallery";
import { ShareButton } from "@/components/site/ShareButton";
import { Badge, Button, SectionLabel } from "@/components/ui/primitives";
import {
  getProjectBySlug,
  getImagesByProject,
  getCategories,
  getSiblingProjects,
} from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  if (!isSupabaseConfigured) return { title: "المشروع" };
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "المشروع" };
  return {
    title: project.title,
    description: project.description ?? `مشروع تصوير: ${project.title}`,
    openGraph: {
      title: project.title,
      description: project.description ?? undefined,
      type: "article",
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!isSupabaseConfigured) {
    notFound();
  }

  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [images, categories, siblings] = await Promise.all([
    getImagesByProject(project.id),
    getCategories(),
    getSiblingProjects(project.id),
  ]);

  const category = categories.find((c) => c.id === project.category_id);

  return (
    <article className="animate-fade-in">
      {/* رأس المشروع */}
      <header className="border-b border-[var(--fg)]/10 bg-[var(--bg)]/40">
        <div className="container-luxe py-14 sm:py-20">
          <Link
            href="/portfolio"
            className="mb-8 inline-flex items-center gap-2 text-sm text-[var(--fg)]/55 transition hover:text-accent"
          >
            <ArrowRight className="h-4 w-4" />
            رجوع إلى المعرض
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="max-w-2xl">
              {category && (
                <Badge tone="accent" className="mb-4">
                  <Folder className="h-3.5 w-3.5" />
                  {category.name}
                </Badge>
              )}
              <h1 className="text-3xl font-semibold leading-tight tracking-wide sm:text-4xl md:text-5xl">
                {project.title}
              </h1>
              {project.description && (
                <p className="mt-5 leading-relaxed text-[var(--fg)]/70">
                  {project.description}
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-[var(--fg)]/55">
                {project.project_date && (
                  <span className="inline-flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-accent" />
                    {formatDate(project.project_date)}
                  </span>
                )}
                <span className="inline-flex items-center gap-2">
                  {images.length} صورة
                </span>
              </div>
            </div>

            <ShareButton
              title={project.title}
              className="shrink-0"
              variant="outline"
            />
          </div>
        </div>
      </header>

      {/* المعرض */}
      <div className="container-luxe py-12 sm:py-16">
        {images.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--fg)]/20 px-6 py-20 text-center">
            <p className="text-lg font-medium">لا توجد صور في هذا المشروع بعد</p>
            <Link href="/portfolio" className="mt-4 inline-block">
              <Button variant="outline" size="sm">
                العودة إلى المعرض
              </Button>
            </Link>
          </div>
        ) : (
          <MasonryGallery images={images} />
        )}
      </div>

      {/* الانتقال بين المشاريع */}
      <nav className="border-t border-[var(--fg)]/10">
        <div className="container-luxe grid gap-4 py-10 sm:grid-cols-2">
          {siblings.prev ? (
            <Link
              href={`/portfolio/${siblings.prev.slug}`}
              className="group flex items-center gap-4 rounded-2xl border border-[var(--fg)]/10 p-5 transition hover:border-[var(--fg)]/30"
            >
              <ArrowRight className="h-5 w-5 shrink-0 text-[var(--fg)]/40 transition group-hover:translate-x-1 group-hover:text-accent" />
              <div>
                <p className="text-2xs uppercase tracking-[0.3em] text-[var(--fg)]/45">
                  السابق
                </p>
                <p className="font-medium">{siblings.prev.title}</p>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {siblings.next && (
            <Link
              href={`/portfolio/${siblings.next.slug}`}
              className="group flex items-center justify-end gap-4 rounded-2xl border border-[var(--fg)]/10 p-5 text-right transition hover:border-[var(--fg)]/30 sm:col-start-2"
            >
              <div className="text-right">
                <p className="text-2xs uppercase tracking-[0.3em] text-[var(--fg)]/45">
                  التالي
                </p>
                <p className="font-medium">{siblings.next.title}</p>
              </div>
              <ArrowLeft className="h-5 w-5 shrink-0 text-[var(--fg)]/40 transition group-hover:-translate-x-1 group-hover:text-accent" />
            </Link>
          )}
        </div>
      </nav>

      {/* دعوة خفيفة */}
      <section className="container-luxe pb-20">
        <div className="rounded-3xl border border-[var(--fg)]/10 bg-[var(--bg)]/50 p-10 text-center">
          <SectionLabel>هل أعجبتك هذه الأعمال؟</SectionLabel>
          <h2 className="text-2xl font-semibold tracking-wide">
            أحرّك أفكارك بالصورة
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[var(--fg)]/60">
            تواصل معي لتحقيق مشروعك الفوتوغرافي القادم.
          </p>
          <Link href="/contact" className="mt-8 inline-block">
            <Button variant="gold" size="lg">
              ابدأ مشروعك
            </Button>
          </Link>
        </div>
      </section>
    </article>
  );
}
