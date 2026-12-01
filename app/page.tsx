import Link from "next/link";
import { ArrowRight, Phone, MessageCircle } from "lucide-react";

import { Hero } from "@/components/site/Hero";
import { ProjectCard } from "@/components/site/ProjectCard";
import {
  Badge,
  Button,
  SectionLabel,
  EmptyState,
} from "@/components/ui/primitives";
import { getProfile, getPublishedProjects, getCategories } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { portraitUrl } from "@/lib/images";

export default async function HomePage() {
  const [profile, projects, categories] = await Promise.all([
    isSupabaseConfigured ? getProfile() : Promise.resolve(null),
    isSupabaseConfigured ? getPublishedProjects(6) : Promise.resolve([]),
    isSupabaseConfigured ? getCategories() : Promise.resolve([]),
  ]);

  const heroTitle = profile?.hero_title || profile?.full_name || "عرفات المقرعي";
  const heroSubtitle =
    profile?.tagline ||
    "ألتقط الضوء واللحظة في صور تبقى أثرًا طويلًا — فن الصورة في بساطة مؤثّرة.";
  const heroTagline = profile?.hero_subtitle;

  return (
    <>
      <Hero
        title={heroTitle}
        subtitle={heroSubtitle}
        tagline={heroTagline}
        heroImages={profile?.hero_images ?? []}
      />

      {/* أحدث المشاريع / أبرز الأعمال */}
      <section id="latest" className="container-luxe py-20 sm:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionLabel>أبرز الأعمال</SectionLabel>
            <h2 className="text-3xl font-semibold tracking-wide sm:text-4xl">
              أحدث المشاريع
            </h2>
          </div>
          {projects.length > 0 && (
            <Link href="/portfolio">
              <Button variant="ghost" size="sm" className="gap-1.5">
                عرض المعرض الكامل
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          )}
        </div>

        <div className="mt-10">
          {projects.length === 0 ? (
            <EmptyState
              title="الأعمال ستظهر هنا"
              description="عند نشر مشاريعك من لوحة التحكم، ستظهر أحدث أعمالك في هذا القسم."
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => {
                const category = categories.find(
                  (c) => c.id === project.category_id
                );
                return (
                  <ProjectCard key={project.id} project={project} category={category} />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* التصنيفات */}
      {categories.length > 0 && (
        <section className="border-y border-[var(--fg)]/10 bg-[var(--bg)]/40">
          <div className="container-luxe py-16">
            <SectionLabel>تصنيفات الأعمال</SectionLabel>
            <div className="flex flex-wrap gap-3">
              {categories.map((cat) => (
                <Link key={cat.id} href={`/portfolio?category=${cat.slug}`}>
                  <Badge
                    tone="neutral"
                    className="cursor-pointer transition hover:border-accent/50 hover:text-accent"
                  >
                    {cat.name}
                  </Badge>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* نبذة عن المصور */}
      <section className="container-luxe py-20 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionLabel>عن المصور</SectionLabel>
            <h2 className="text-3xl font-semibold tracking-wide sm:text-4xl">
              {profile?.full_name ?? "عرفات المقرعي"}
            </h2>
            <p className="mt-2 text-base text-accent">
              {profile?.professional_title ?? "مصور فوتوغرافي"}
            </p>
            <p className="mt-6 max-w-xl leading-relaxed text-[var(--fg)]/70">
              {profile?.intro_home ||
                "أعمل في عالم التصوير الفوتوغرافي بوصفه فنًا يروي القصص عبر الضوء، مع التركيز على البساطة والتفاصيل التي تترك أثرًا. كل صورة هي محاولة لحفظ لحظة استثنائية كما لو كانت خاصة بك وحدك."}
            </p>
            <Link href="/about">
              <Button variant="outline" size="md" className="mt-8">
                معرفة المزيد
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="relative">
            <div className="aspect-[4/5] w-full overflow-hidden rounded-3xl border border-[var(--fg)]/10 bg-[var(--fg)]/5">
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
        </div>
      </section>

      {/* دعوة للتواصل */}
      <section className="relative overflow-hidden bg-ink-950">
        <div className="grain absolute inset-0 opacity-40" />
        <div className="container-luxe relative py-24 text-center sm:py-32">
          <SectionLabel className="[&>span]:text-accent-light">دعوة</SectionLabel>
          <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-wide text-white sm:text-4xl">
            لديك فكرة لجلسة تصوير؟
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-relaxed text-white/65">
            شاركني تفاصيل مشروعك، وسأعود إليك خلال أقصر وقت ممكن لتحويل رؤيتك إلى صورة.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link href="/contact">
              <Button size="lg" variant="gold">
                حجز جلسة تصوير
              </Button>
            </Link>
            {profile?.whatsapp_url && (
              <a href={profile.whatsapp_url} target="_blank" rel="noopener noreferrer">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/30 text-white hover:border-white/70"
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
    </>
  );
}
