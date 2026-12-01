import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";

import { Hero } from "@/components/site/Hero";
import { FeaturedProject } from "@/components/site/FeaturedProject";
import { ProjectCard } from "@/components/site/ProjectCard";
import {
  Button,
  SectionHeading,
  EmptyState,
} from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { getProfile, getPublishedProjects, getCategories } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { portraitUrl } from "@/lib/images";

export default async function HomePage() {
  const [profile, projects, categories] = await Promise.all([
    isSupabaseConfigured ? getProfile() : Promise.resolve(null),
    isSupabaseConfigured ? getPublishedProjects(8) : Promise.resolve([]),
    isSupabaseConfigured ? getCategories() : Promise.resolve([]),
  ]);

  const heroTitle = profile?.hero_title || profile?.full_name || "عرفات المقرعي";
  const heroSubtitle =
    profile?.tagline ||
    "ألتقط الضوء واللحظة في صور تبقى أثرًا طويلًا — فن الصورة في بساطة مؤثّرة.";
  const heroTagline = profile?.hero_subtitle;

  const [lead, ...rest] = projects;

  return (
    <>
      <Hero
        title={heroTitle}
        subtitle={heroSubtitle}
        tagline={heroTagline}
        heroImages={profile?.hero_images ?? []}
      />

      {/* ===== أبرز الأعمال — تركيب تحريري ===== */}
      <section id="latest" className="container-luxe py-26 sm:py-34">
        <Reveal>
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              index="01"
              kicker="أعمال مختارة"
              title="أحدث المشاريع"
            />
            {projects.length > 0 && (
              <Link
                href="/portfolio"
                className="link-underline inline-flex items-center gap-2 text-sm font-medium text-fg"
              >
                المعرض الكامل
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </Reveal>

        {projects.length === 0 ? (
          <EmptyState
            title="الأعمال ستظهر هنا"
            description="عند نشر مشاريعك من لوحة التحكم، ستظهر أحدث أعمالك في هذا القسم بأسلوب تحريري أنيق."
          />
        ) : (
          <div className="space-y-20 lg:space-y-26">
            {/* المشروع القيادي */}
            <Reveal>
              <FeaturedProject
                project={lead}
                category={
                  categories.find((c) => c.id === lead.category_id) ?? null
                }
                index="01"
              />
            </Reveal>

            {/* البقية — شبكة تحريرية بأحجام متنوعة */}
            {rest.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2">
                  {rest.slice(0, 4).map((project, i) => (
                    <Reveal
                      key={project.id}
                      variant={i % 2 === 1 ? "left" : "up"}
                      delay={i * 120}
                    >
                      <ProjectCard
                        project={project}
                        category={
                          categories.find((c) => c.id === project.category_id) ??
                            null
                        }
                        variant={i % 2 === 1 ? "wide" : "default"}
                      />
                    </Reveal>
                  ))}
                </div>
            )}
          </div>
        )}
      </section>

      {/* ===== فلسفة / بيان فني ===== */}
      <Reveal>
        <section className="border-y border-fg/12 bg-bg/40">
          <div className="container-luxe grid gap-12 py-22 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionHeading index="02" kicker="بيان" title="فن الصورة" />
            </div>
            <div className="flex flex-col justify-center gap-6">
              <p className="font-display text-2xl font-semibold leading-[1.7] tracking-tight text-fg sm:text-3xl">
                {profile?.philosophy ||
                  "أعمل في عالم التصوير الفوتوغرافي بوصفه فنًا يروي القصص عبر الضوء، مع التركيز على البساطة والتفاصيل التي تترك أثرًا. كل صورة هي محاولة لحفظ لحظة استثنائية كما لو كانت خاصة بك وحدك."}
              </p>
              <p className="max-w-xl prose-luxe">
                {profile?.intro_home ||
                  "أقدّم جلسات تصوير مخصصة تجمع بين الرؤية الفنية والدقة التقنية، لأصنع صورًا لا تُنسى وتحكي قصتك بأسلوب هادئ واحترافي."}
              </p>
              <Link
                href="/about"
                className="link-underline inline-flex w-fit items-center gap-2 text-sm font-medium text-fg"
              >
                التعرّف على المصور
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* ===== التصنيفات — مؤشر تحريري ===== */}
      {categories.length > 0 && (
        <Reveal>
          <section className="container-luxe py-22 sm:py-26">
            <SectionHeading
              index="03"
              kicker="مجالات"
              title="تصنيفات الأعمال"
              className="mb-12"
            />
            <div className="grid gap-px overflow-hidden rounded-2xl border border-fg/12 bg-fg/12 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((cat, i) => (
                <Reveal key={cat.id} variant="up" delay={i * 90}>
                  <Link
                    href={`/portfolio?category=${cat.slug}`}
                    className="group flex h-full items-center justify-between gap-4 bg-bg p-7 transition-all duration-300 hover:bg-fg/[0.03]"
                  >
                    <div className="flex flex-col gap-1">
                      <span className="font-display text-lg font-semibold text-fg transition-colors group-hover:text-accent">
                        {cat.name}
                      </span>
                      {cat.description && (
                        <span className="line-clamp-2 text-xs leading-relaxed text-fg/45">
                          {cat.description}
                        </span>
                      )}
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-fg/30 transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent" />
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      {/* ===== نبذة عن المصور ===== */}
      <section className="container-luxe py-22 sm:py-26">
        <Reveal>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="relative">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-3xl bg-fg/[0.03]">
                {profile?.portrait_path ? (
                  <img
                    src={portraitUrl(profile.portrait_path)}
                    alt={profile.full_name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <img
                    src="/images/portrait.jpg"
                    alt={profile?.full_name ?? "عرفات المقرعي"}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <SectionHeading index="04" kicker="عن المصور" title="قصة الضوء" />
              <p className="prose-luxe">
                {profile?.intro_home ||
                  "مصور فوتوغرافي يعمل على تحويل اللحظة إلى أثر بصري دائم، عبر تركيزٍ على البساطة والتفاصيل التي تحمل قصصًا صامتة."}
              </p>
              <Link
                href="/about"
                className="link-underline inline-flex w-fit items-center gap-2 text-sm font-medium text-fg"
              >
                معرفة المزيد
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ===== دعوة للتواصل ===== */}
      <Reveal>
        <section className="relative overflow-hidden bg-ink-950">
          <div className="grain absolute inset-0 opacity-40" />
          <div className="container-luxe relative grid gap-10 py-26 text-center sm:py-34 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:text-start">
            <div className="flex flex-col items-center gap-6 lg:items-start">
              <SectionHeading
                index="05"
                kicker="دعوة"
                title="لديك فكرة لجلسة تصوير؟"
                className="[&_h2]:text-white [&_.text-fg]:text-white/50"
              />
              <p className="max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">
                شاركني تفاصيل مشروعك، وسأعود إليك خلال أقصر وقت ممكن لتحويل
                رؤيتك إلى صورة.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <Link href="/contact">
                <Button size="lg" variant="gold">
                  حجز جلسة تصوير
                </Button>
              </Link>
              {profile?.whatsapp_url && (
                <a
                  href={profile.whatsapp_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white/30 text-white hover:border-white/70 hover:bg-white/5"
                  >
                    <MessageCircle className="h-4 w-4" />
                    تواصل عبر واتساب
                  </Button>
                </a>
              )}
              {profile?.contact_phone && (
                <a
                  href={`tel:${profile.contact_phone}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-4 text-sm text-white/70 transition hover:text-white"
                >
                  <Phone className="h-4 w-4" />
                  {profile.contact_phone}
                </a>
              )}
            </div>
          </div>
        </section>
      </Reveal>
    </>
  );
}
