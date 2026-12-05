import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Quote, ArrowRight } from "lucide-react";

import {
  SectionHeading,
  Badge,
  EmptyState,
} from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { T } from "@/components/site/T";
import { getProfile } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { portraitUrl } from "@/lib/images";

export const metadata: Metadata = {
  title: "عن المصور",
  description:
    "تعرّف على عرفات المقرعي، مصور فيديو بأسلوب سينمائي وثائقي في تصوير الفعاليات والكواليس والاحتفالات والمؤتمرات.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const profile = isSupabaseConfigured ? await getProfile() : null;

  const portrait = portraitUrl(profile?.portrait_path ?? null);

  return (
    <div className="container-luxe py-16 sm:py-24">
      {/* الترويجة */}
      <Reveal>
        <header className="mb-20 max-w-3xl">
          <SectionHeading
            as="h1"
            index="01"
            kicker={<T k="aboutPage.kicker" />}
            title={profile?.full_name ?? "عرفات المقرعي"}
          />
          <p className="mt-5 text-lg tracking-normal text-accent">
            {profile?.professional_title || <T k="hero.kicker" />}
          </p>
        </header>
      </Reveal>

      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        {/* الصورة الشخصية — عالقة */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl bg-fg/[0.03]">
              <img
                src={portrait}
                alt={profile?.full_name ?? "عرفات المقرعي"}
                className={`h-full w-full object-cover ${profile?.portrait_path ? "object-center" : "object-[70%_35%]"}`}
              />
            </div>
          </Reveal>
          {profile?.tagline && (
            <p className="mt-6 text-center text-base leading-relaxed tracking-normal text-fg/60">
              {profile.tagline}
            </p>
          )}
        </div>

        {/* المحتوى */}
        <div className="flex flex-col gap-20">
          {/* النص التعريفي */}
          <section>
            <Reveal>
              {profile?.bio ? (
                <p className="font-display text-2xl font-medium leading-[1.9] tracking-normal text-fg/85 sm:text-[1.7rem]">
                  {profile.bio}
                </p>
              ) : (
                <EmptyState
                  title="النص التعريفي سيظهر هنا"
                  description="عند إضافة نبذتك التعريفية من لوحة التحكم (إدارة المحتوى)، ستظهر هنا مباشرة."
                />
              )}
            </Reveal>
          </section>

          {/* الفلسفة والأسلوب */}
          <section>
            <Reveal>
              <SectionHeading
                index="02"
                kicker={<T k="aboutPage.philosophyKicker" />}
                title={<T k="aboutPage.philosophyTitle" />}
              />
              <div className="relative mt-8 overflow-hidden rounded-3xl border border-fg/12 bg-bg/40 p-8 sm:p-10">
                <Quote className="absolute right-6 top-6 h-12 w-12 text-accent/20" />
                {profile?.philosophy ? (
                  <p className="font-display text-xl font-medium leading-[1.9] tracking-normal text-fg/75 sm:text-2xl">
                    {profile.philosophy}
                  </p>
                ) : (
                  <p className="text-fg/65">
                    ستظهر فلسفتك وأسلوبك في التصوير هنا بمجرد إضافتهما من لوحة
                    التحكم (محتوى الموقع).
                  </p>
                )}
              </div>
            </Reveal>
          </section>

          {/* أنواع التصوير */}
          {(profile?.services?.length ?? 0) > 0 && (
            <section>
              <Reveal>
                <SectionHeading
                  index="03"
                  kicker={<T k="aboutPage.servicesKicker" />}
                  title={<T k="aboutPage.servicesTitle" />}
                />
                <div className="mt-8 flex flex-wrap gap-3">
                  {profile!.services.map((service) => (
                    <Badge key={service} tone="neutral">
                      <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                      {service}
                    </Badge>
                  ))}
                </div>
              </Reveal>
            </section>
          )}

          {/* الخبرات */}
          {(profile?.experience?.length ?? 0) > 0 && (
            <section>
              <Reveal>
                <SectionHeading
                  index="04"
                  kicker={<T k="aboutPage.expKicker" />}
                  title={<T k="aboutPage.expTitle" />}
                />
                <ul className="mt-8 space-y-5">
                  {profile!.experience.map((exp) => (
                    <li
                      key={exp}
                      className="flex items-start gap-4 text-fg/75"
                    >
                      <CheckCircle2 className="mt-1.5 h-4 w-4 shrink-0 text-accent" />
                      <span className="leading-relaxed tracking-normal">{exp}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>
          )}

          {/* روابط مهنية */}
          <section>
            <Reveal>
              <SectionHeading
                index="05"
                kicker={<T k="aboutPage.linksKicker" />}
                title={<T k="aboutPage.linksTitle" />}
              />
              <div className="mt-8 flex flex-wrap gap-3">
                {profile?.whatsapp_url && (
                  <a
                    href={profile.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-fg/15 px-5 py-2.5 text-sm text-fg/70 transition hover:border-accent/50 hover:text-accent"
                  >
                    <T k="contact.whatsapp" />
                  </a>
                )}
                {profile?.contact_email && (
                  <a
                    href={`mailto:${profile.contact_email}`}
                    className="rounded-full border border-fg/15 px-5 py-2.5 text-sm text-fg/70 transition hover:border-accent/50 hover:text-accent"
                  >
                    {profile.contact_email}
                  </a>
                )}
                {profile?.contact_phone && (
                  <a
                    href={`tel:${profile.contact_phone}`}
                    className="rounded-full border border-fg/15 px-5 py-2.5 text-sm text-fg/70 transition hover:border-accent/50 hover:text-accent"
                  >
                    {profile.contact_phone}
                  </a>
                )}
              </div>
            </Reveal>
          </section>

          {/* CTA */}
          <Reveal>
            <div className="dark flex flex-col items-start gap-5 rounded-3xl bg-ink-950 p-8 sm:p-10">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                <T k="aboutPage.ctaTitle" />
              </h2>
              <p className="max-w-md text-sm leading-relaxed text-white/60">
                <T k="aboutPage.ctaDesc" />
              </p>
              <Link href="/contact">
                <span className="inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 text-sm font-medium text-on-accent transition hover:bg-accent-light">
                  <T k="aboutPage.ctaButton" />
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
