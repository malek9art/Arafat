import type { Metadata } from "next";
import { CheckCircle2, Quote } from "lucide-react";

import { SectionLabel, Badge, EmptyState } from "@/components/ui/primitives";
import { getProfile } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { portraitUrl } from "@/lib/images";

export const metadata: Metadata = {
  title: "عن المصور",
};

export default async function AboutPage() {
  const profile = isSupabaseConfigured ? await getProfile() : null;

  const portrait = portraitUrl(profile?.portrait_path ?? null);

  return (
    <div className="container-luxe py-16 sm:py-24">
      {/* الترويجة */}
      <header className="mb-16 text-center">
        <SectionLabel>عن المصور</SectionLabel>
        <h1 className="text-4xl font-semibold tracking-wide sm:text-5xl">
          {profile?.full_name ?? "عرفات المقرعي"}
        </h1>
        <p className="mt-3 text-accent">
          {profile?.professional_title ?? "مصور فوتوغرافي"}
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* الصورة الشخصية */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-md overflow-hidden rounded-3xl border border-[var(--fg)]/10 bg-[var(--fg)]/5">
            <img
              src={portrait}
              alt={profile?.full_name ?? "عرفات المقرعي"}
              className="h-full w-full object-cover"
            />
          </div>
          {profile?.tagline && (
            <p className="mt-6 text-center text-base leading-relaxed text-[var(--fg)]/65">
              {profile.tagline}
            </p>
          )}
        </div>

        {/* المحتوى */}
        <div className="space-y-16">
          {/* النص التعريفي */}
          <section>
            {profile?.bio ? (
              <p className="text-lg leading-[2] text-[var(--fg)]/80">
                {profile.bio}
              </p>
            ) : (
              <EmptyState
                title="النص التعريفي سيظهر هنا"
                description="عند إضافة نبذتك التعريفية من لوحة التحكم (إدارة المحتوى)، ستظهر هنا مباشرة."
              />
            )}
          </section>

          {/* الفلسفة والأسلوب */}
          <section>
            <SectionLabel>الفلسفة والأسلوب</SectionLabel>
            <div className="relative rounded-2xl border border-[var(--fg)]/10 bg-[var(--bg)]/50 p-8">
              <Quote className="absolute right-6 top-6 h-10 w-10 text-accent/20" />
              {profile?.philosophy ? (
                <p className="text-lg leading-[2] text-[var(--fg)]/75">
                  {profile.philosophy}
                </p>
              ) : (
                <p className="text-[var(--fg)]/50">
                  ستظهر فلسفتك وأسلوبك في التصوير هنا بمجرد إضافتهما من لوحة التحكم.
                </p>
              )}
            </div>
          </section>

          {/* أنواع التصوير */}
          {(profile?.services?.length ?? 0) > 0 && (
            <section>
              <SectionLabel>أنواع التصوير</SectionLabel>
              <div className="flex flex-wrap gap-3">
                {profile!.services.map((service) => (
                  <Badge key={service} tone="neutral">
                    <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                    {service}
                  </Badge>
                ))}
              </div>
            </section>
          )}

          {/* الخبرات */}
          {(profile?.experience?.length ?? 0) > 0 && (
            <section>
              <SectionLabel>الخبرات والإنجازات</SectionLabel>
              <ul className="space-y-4">
                {profile!.experience.map((exp) => (
                  <li
                    key={exp}
                    className="flex items-start gap-3 text-[var(--fg)]/75"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-accent" />
                    <span className="leading-relaxed">{exp}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* روابط مهنية */}
          <section>
            <SectionLabel>الروابط المهنية</SectionLabel>
            <div className="flex flex-wrap gap-3">
              {profile?.whatsapp_url && (
                <a
                  href={profile.whatsapp_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-[var(--fg)]/15 px-5 py-2.5 text-sm text-[var(--fg)]/75 transition hover:border-accent/50 hover:text-accent"
                >
                  واتساب
                </a>
              )}
              {profile?.contact_email && (
                <a
                  href={`mailto:${profile.contact_email}`}
                  className="rounded-full border border-[var(--fg)]/15 px-5 py-2.5 text-sm text-[var(--fg)]/75 transition hover:border-accent/50 hover:text-accent"
                >
                  {profile.contact_email}
                </a>
              )}
              {profile?.contact_phone && (
                <a
                  href={`tel:${profile.contact_phone}`}
                  className="rounded-full border border-[var(--fg)]/15 px-5 py-2.5 text-sm text-[var(--fg)]/75 transition hover:border-accent/50 hover:text-accent"
                >
                  {profile.contact_phone}
                </a>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
