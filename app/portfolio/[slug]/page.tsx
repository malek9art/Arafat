import { originalImageUrl } from "@/lib/images";
import { notFound } from "next/navigation";

import { T } from "@/components/site/T";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, CalendarDays, Folder, ImageIcon } from "lucide-react";

import { MasonryGallery } from "@/components/site/MasonryGallery";
import { ShareButton } from "@/components/site/ShareButton";
import { Badge, Button, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import {
  getProjectBySlug,
  getImagesByProject,
  getCategories,
  getSiblingProjects,
} from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";

// صفحات المشاريع تُولَّد عند أول زيارة ثم تُخدم من الذاكرة المؤقتة (ISR)،
// وتُبطَل تلقائيًا عند تعديل المشروع أو صوره من لوحة التحكم.
/** الروابط العربية قد تصل مُرمَّزة (%D8%…) */
function safeDecode(v: string) {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
}

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  if (!isSupabaseConfigured) return { title: "المشروع" };
  const slug = safeDecode((await params).slug);
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "المشروع" };
  return {
    title: project.title,
    description: project.description ?? `مشروع تصوير: ${project.title}`,
    alternates: { canonical: `/portfolio/${slug}` },
    openGraph: {
      title: project.title,
      description: project.description ?? undefined,
      type: "article",
      ...(project.cover_image_path
        ? { images: [{ url: originalImageUrl(project.cover_image_path), alt: project.title }] }
        : {}),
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

  const slug = safeDecode((await params).slug);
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
      {/* رأس المشروع التحريري */}
      <header className="border-b border-fg/12 bg-bg/40">
        <div className="container-luxe py-14 sm:py-20">
          <Reveal>
            <Link
              href="/portfolio"
              className="mb-10 inline-flex items-center gap-2 text-sm text-fg/65 transition hover:text-accent"
            >
              <ArrowRight className="h-4 w-4" />
              رجوع إلى المعرض
            </Link>

            <div className="flex flex-wrap items-start justify-between gap-6">
              <div className="max-w-2xl">
                {category && (
                  <Badge tone="accent" className="mb-5">
                    <Folder className="h-3.5 w-3.5" />
                    {category.name}
                  </Badge>
                )}
                <h1 className="font-display text-4xl font-semibold leading-[1.1] tracking-tight text-fg sm:text-5xl md:text-[3.5rem]">
                  {project.title}
                </h1>
                {project.description && (
                  <p className="mt-6 text-lg leading-[1.9] tracking-normal text-fg/65">
                    {project.description}
                  </p>
                )}
                <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-fg/65">
                  {project.project_date && (
                    <span className="inline-flex items-center gap-2">
                      <CalendarDays className="h-4 w-4 text-accent" />
                      {formatDate(project.project_date)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-2">
                    <ImageIcon className="h-4 w-4 text-accent" />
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
          </Reveal>
        </div>
      </header>

      {/* المعرض */}
      <div className="container-luxe py-14 sm:py-16">
        {images.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-fg/18 px-6 py-20 text-center">
            <p className="font-display text-xl font-semibold tracking-tight">
              لا توجد صور في هذا المشروع بعد
            </p>
            <Link href="/portfolio" className="mt-6 inline-block">
              <Button variant="outline" size="sm">
                العودة إلى المعرض
              </Button>
            </Link>
          </div>
        ) : (
          <MasonryGallery images={images} />
        )}
      </div>

      {/* الانتقال بين المشاريع — شريط تحريري */}
      <nav className="border-t border-fg/12">
        <div className="container-luxe grid gap-px overflow-hidden bg-fg/12 sm:grid-cols-2">
          {siblings.prev ? (
            <Link
              href={`/portfolio/${siblings.prev.slug}`}
              className="group flex items-center gap-4 bg-bg p-7 transition-colors hover:bg-fg/[0.02] sm:col-span-1"
            >
              <ArrowRight className="h-5 w-5 shrink-0 text-fg/65 transition group-hover:translate-x-1 group-hover:text-accent" />
              <div className="min-w-0">
                <p className="text-2xs font-medium uppercase tracking-widest text-fg/65">
                  السابق
                </p>
                <p className="mt-1 truncate font-display text-lg font-semibold text-fg transition group-hover:text-accent">
                  {siblings.prev.title}
                </p>
              </div>
            </Link>
          ) : (
            <div className="bg-bg p-7 sm:col-span-1" />
          )}
          {siblings.next && (
            <Link
              href={`/portfolio/${siblings.next.slug}`}
              className="group flex items-center justify-end gap-4 bg-bg p-7 text-right transition-colors hover:bg-fg/[0.02] sm:col-span-1"
            >
              <div className="min-w-0 text-right">
                <p className="text-2xs font-medium uppercase tracking-widest text-fg/65">
                  التالي
                </p>
                <p className="mt-1 truncate font-display text-lg font-semibold text-fg transition group-hover:text-accent">
                  {siblings.next.title}
                </p>
              </div>
              <ArrowLeft className="h-5 w-5 shrink-0 text-fg/65 transition group-hover:-translate-x-1 group-hover:text-accent" />
            </Link>
          )}
        </div>
      </nav>

      {/* دعوة خفيفة */}
      <section className="container-luxe py-20">
        <Reveal>
          <div className="rounded-3xl border border-fg/12 bg-bg/50 p-10 text-center sm:p-14">
            <SectionHeading
              index=""
              kicker={<T k="project.ctaKicker" />}
              title={<T k="project.ctaTitle" />}
              align="center"
              className="[&_h2]:text-2xl"
            />
            <p className="mx-auto mt-4 max-w-xl text-fg/65">
              <T k="portfolio.projectCta" />
            </p>
            <Link href="/contact" className="mt-8 inline-block">
              <Button variant="gold" size="lg">
                <T k="aboutPage.ctaButton" />
              </Button>
            </Link>
          </div>
        </Reveal>
      </section>
    </article>
  );
}
