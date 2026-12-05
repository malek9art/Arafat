import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";

import { PhotographyHero } from "@/components/site/PhotographyHero";
import { Services, type ServiceKey, type ServiceVisual } from "@/components/site/Services";
import { T } from "@/components/site/T";
import { FeaturedGallery } from "@/components/site/FeaturedGallery";
import { BookingProcess } from "@/components/site/BookingProcess";
import { Testimonials } from "@/components/site/Testimonials";
import { SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { getProfile, getGalleryImages, getCategories, getApprovedTestimonials } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { portraitUrl } from "@/lib/images";

export default async function HomePage() {
  const [profile, gallery, categories, testimonials] = await Promise.all([
    isSupabaseConfigured ? getProfile() : Promise.resolve(null),
    isSupabaseConfigured ? getGalleryImages() : Promise.resolve([]),
    isSupabaseConfigured ? getCategories() : Promise.resolve([]),
    isSupabaseConfigured ? getApprovedTestimonials(9) : Promise.resolve([]),
  ]);

  const name = profile?.full_name ?? "عرفات المقرعي";
  const heroImages = profile?.hero_images ?? [];
  const portrait = portraitUrl(profile?.portrait_path ?? null);
  // الصورة الافتراضية أفقية والشخص في يمينها: نقطة تركيز تحافظ على الوجه
  const portraitFocus = profile?.portrait_path ? "object-center" : "object-[70%_35%]";

  // صورة حقيقية لكل خدمة: أول صورة منشورة في التصنيف المطابق (إن وُجدت)
  const serviceKeys: ServiceKey[] = ["events", "bts", "celebrations", "conferences"];
  const visuals: Partial<Record<ServiceKey, ServiceVisual>> = {};
  for (const key of serviceKeys) {
    const img = gallery.find((g) => g.project_category_slug === key);
    if (img) {
      visuals[key] = {
        path: img.storage_path,
        alt: img.alt_text || img.title || img.project_title,
      };
    }
  }

  // تقليل حجم الصفحة: نرسل للمتصفح فقط ما يحتاجه المعرض المختصر
  // (أول 12 صورة للكل + أول 12 لكل تصنيف)، ونُظهر التصنيفات التي فيها صور فقط.
  const FEATURED_LIMIT = 12;
  const featuredIds = new Set(gallery.slice(0, FEATURED_LIMIT).map((g) => g.id));
  const perCategory = new Map<string, number>();
  for (const g of gallery) {
    const slug = g.project_category_slug;
    if (!slug) continue;
    const n = perCategory.get(slug) ?? 0;
    if (n < FEATURED_LIMIT) {
      featuredIds.add(g.id);
      perCategory.set(slug, n + 1);
    }
  }
  const featuredItems = gallery.filter((g) => featuredIds.has(g.id));
  const featuredCategories = categories.filter((c) => perCategory.has(c.slug));

  return (
    <>
      <PhotographyHero
        name={name}
        kicker={profile?.professional_title ?? null}
        statement={profile?.hero_subtitle ?? profile?.tagline ?? null}
        role={profile?.hero_title ?? null}
        heroImages={heroImages}
        portrait={portrait}
      />

      {/* ===== الخدمات ===== */}
      <Services visuals={visuals} />

      {/* ===== معرض الأعمال المختارة (قابل للتصفية) ===== */}
      <FeaturedGallery items={featuredItems} categories={featuredCategories} limit={FEATURED_LIMIT} />

      {/* ===== عن المصور ===== */}
      <section className="container-luxe py-22 sm:py-26">
        <Reveal>
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div className="relative">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-3xl bg-fg/[0.03]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={portrait}
                  alt={name}
                  loading="lazy"
                  decoding="async"
                  className={`h-full w-full object-cover ${portraitFocus}`}
                />
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <SectionHeading
                index="03"
                kicker={undefined}
                title={<T k="about.title" />}
              />
              <p className="text-2xs font-medium uppercase tracking-widest text-accent">
                <T k="about.kicker" />
              </p>
              <p className="prose-luxe">
                {profile?.intro_home || <T k="about.intro" />}
              </p>
              {profile?.philosophy && (
                <blockquote className="border-s-2 border-accent/60 ps-5 text-fg/75">
                  {profile.philosophy}
                </blockquote>
              )}
              {!profile?.intro_home && !profile?.bio && (
                <p className="rounded-lg border border-dashed border-fg/20 px-4 py-3 text-xs text-fg/65">
                  <T k="about.bioNeeded" />
                </p>
              )}
              <Link
                href="/about"
                className="link-underline inline-flex w-fit items-center gap-2 text-sm font-medium text-fg"
              >
                <T k="about.cta" />
                <ArrowRight aria-hidden className="h-4 w-4 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ===== خطوات الحجز ===== */}
      <BookingProcess />

      {/* ===== آراء العملاء (المعتمدة + نموذج إضافة رأي) ===== */}
      <Testimonials items={testimonials} />

      {/* ===== دعوة للتواصل ===== */}
      <Reveal>
        <section className="dark relative overflow-hidden bg-ink-950">
          <div className="grain absolute inset-0 opacity-40" />
          <div className="vignette absolute inset-0" />
          <div className="container-luxe relative grid gap-10 py-26 text-center sm:py-34 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:text-start">
            <div className="flex flex-col items-center gap-6 lg:items-start">
              <SectionHeading
                index="06"
                kicker={undefined}
                title={<T k="cta.title" />}
                
              />
              <p className="max-w-xl text-base leading-relaxed text-white/65 sm:text-lg">
                <T k="cta.desc" />
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 lg:justify-start">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-full bg-accent px-8 py-4 text-sm font-medium text-on-accent transition hover:bg-accent-light"
              >
                <T k="hero.cta2" />
              </Link>
              {profile?.whatsapp_url && (
                <a
                  href={profile.whatsapp_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 px-8 py-4 text-sm font-medium text-white transition hover:border-white/70 hover:bg-white/5"
                >
                  <MessageCircle aria-hidden className="h-4 w-4" />
                  <T k="contact.whatsapp" />
                </a>
              )}
              {profile?.contact_phone && (
                <a
                  href={`tel:${profile.contact_phone}`}
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-4 text-sm text-white/70 transition hover:text-white"
                >
                  <Phone aria-hidden className="h-4 w-4" />
                  <span dir="ltr">{profile.contact_phone}</span>
                </a>
              )}
            </div>
          </div>
        </section>
      </Reveal>
    </>
  );
}
