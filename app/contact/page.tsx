import type { Metadata } from "next";
import { MessageCircle, Phone, Mail, Send, ArrowRight } from "lucide-react";

import { ContactForm } from "@/components/site/ContactForm";
import { SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { getProfile } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "تواصل وحجز جلسة",
  description:
    "احجز جلسة تصوير مع عرفات المقرعي: أرسل نوع المناسبة والتاريخ والموقع، أو تواصل مباشرة عبر واتساب والهاتف.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const profile = isSupabaseConfigured ? await getProfile() : null;

  const contactItems = [
    {
      icon: Mail,
      label: "البريد الإلكتروني",
      value: profile?.contact_email,
      href: profile?.contact_email ? `mailto:${profile.contact_email}` : undefined,
    },
    {
      icon: Phone,
      label: "رقم الهاتف",
      value: profile?.contact_phone,
      href: profile?.contact_phone ? `tel:${profile.contact_phone}` : undefined,
    },
    {
      icon: MessageCircle,
      label: "واتساب",
      value: "تواصل مباشر",
      href: profile?.whatsapp_url ?? undefined,
    },
  ].filter((item) => item.value);

  return (
    <div className="container-luxe py-16 sm:py-24">
      <Reveal>
        <header className="mb-16 max-w-3xl">
          <SectionHeading as="h1" index="01" kicker="تواصل" title="لبدء جلسة تصويرك" />
          <p className="mt-6 text-lg leading-[1.9] tracking-normal text-fg/60">
            أخبرني عن فكرتك، نوع الجلسة، والجدول الزمني الذي تفضله، وسأقوم بالرد
            عليك في أقرب وقت. جميع الرسائل تُحفظ ويمكن إدارتها من لوحة التحكم.
          </p>
        </header>
      </Reveal>

      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        {/* بيانات التواصل */}
        <aside className="flex flex-col gap-6">
          <Reveal>
            <div className="rounded-3xl border border-fg/12 bg-bg/40 p-8 sm:p-10">
              <h2 className="mb-8 text-xs font-medium uppercase tracking-widest text-fg/65">
                بيانات التواصل
              </h2>
              <ul className="space-y-7">
                {contactItems.map((item) => (
                  <li key={item.label}>
                    {item.href ? (
                      <a
                        href={item.href}
                        target={item.href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="group flex items-start gap-4"
                      >
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-accent/25 text-accent transition-colors group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent">
                          <item.icon className="h-5 w-5" />
                        </span>
                        <span>
                          <span className="block text-2xs font-medium uppercase tracking-widest text-fg/65">
                            {item.label}
                          </span>
                          <span dir={item.icon === Phone ? "ltr" : undefined} className="mt-1 block font-medium text-fg/85">
                            {item.value}
                          </span>
                        </span>
                      </a>
                    ) : (
                      <div className="flex items-start gap-4">
                        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-accent/25 text-accent">
                          <item.icon className="h-5 w-5" />
                        </span>
                        <span>
                          <span className="block text-2xs font-medium uppercase tracking-widest text-fg/65">
                            {item.label}
                          </span>
                          <span dir={item.icon === Phone ? "ltr" : undefined} className="mt-1 block font-medium text-fg/85">
                            {item.value}
                          </span>
                        </span>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {profile?.whatsapp_url && (
            <Reveal>
              <a
                href={profile.whatsapp_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-4 rounded-3xl bg-accent p-6 text-on-accent transition hover:bg-accent-light"
              >
                <div className="flex items-center gap-3">
                  <Send className="h-5 w-5" />
                  <div>
                    <p className="text-sm font-medium">تواصل سريع عبر واتساب</p>
                    <p className="text-xs text-on-accent/80">للاستفسار والحجز المباشر</p>
                  </div>
                </div>
                <ArrowRight className="h-5 w-5" />
              </a>
            </Reveal>
          )}
        </aside>

        {/* النموذج */}
        <div>
          <Reveal>
            <div className="rounded-3xl border border-fg/12 bg-bg/40 p-8 sm:p-10">
              <ContactForm profileEmail={profile?.contact_email} />
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
