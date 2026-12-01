import type { Metadata } from "next";
import { MessageCircle, Phone, Mail, MapPin, Send } from "lucide-react";

import { ContactForm } from "@/components/site/ContactForm";
import { SectionLabel } from "@/components/ui/primitives";
import { getProfile } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "تواصل وحجز جلسة",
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
      <header className="mb-14 max-w-2xl">
        <SectionLabel>تواصل</SectionLabel>
        <h1 className="text-4xl font-semibold tracking-wide sm:text-5xl">
          لبدء جلسة تصويرك
        </h1>
        <p className="mt-5 leading-relaxed text-[var(--fg)]/65">
          أخبرني عن فكرتك، نوع الجلسة، والجدول الزمني الذي تفضله، وسأقوم
          بالرد عليك في أقرب وقت. جميع الرسائل تُحفظ ويمكن إدارتها من لوحة
          التحكم.
        </p>
      </header>

      <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        {/* بيانات التواصل */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-[var(--fg)]/10 bg-[var(--bg)]/50 p-8">
            <h2 className="mb-6 text-sm font-medium tracking-wide text-[var(--fg)]/60">
              بيانات التواصل
            </h2>
            <ul className="space-y-5">
              {contactItems.map((item) => (
                <li key={item.label}>
                  {item.href ? (
                    <a
                      href={item.href}
                      target={item.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="group flex items-start gap-4"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/30 text-accent transition group-hover:bg-accent group-hover:text-ink-950">
                        <item.icon className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block text-2xs uppercase tracking-[0.3em] text-[var(--fg)]/45">
                          {item.label}
                        </span>
                        <span className="mt-1 block font-medium text-[var(--fg)]/85">
                          {item.value}
                        </span>
                      </span>
                    </a>
                  ) : (
                    <div className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-accent/30 text-accent">
                        <item.icon className="h-5 w-5" />
                      </span>
                      <span>
                        <span className="block text-2xs uppercase tracking-[0.3em] text-[var(--fg)]/45">
                          {item.label}
                        </span>
                        <span className="mt-1 block font-medium text-[var(--fg)]/85">
                          {item.value}
                        </span>
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {profile?.whatsapp_url && (
            <a
              href={profile.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-4 rounded-2xl bg-accent p-6 text-ink-950 transition hover:bg-accent-light"
            >
              <div className="flex items-center gap-3">
                <Send className="h-5 w-5" />
                <div>
                  <p className="text-sm font-medium">تواصل سريع عبر واتساب</p>
                  <p className="text-xs text-ink-950/70">للاستفسار والحجز المباشر</p>
                </div>
              </div>
              <MessageCircle className="h-5 w-5" />
            </a>
          )}

          <div className="flex items-center gap-2 rounded-2xl border border-dashed border-[var(--fg)]/15 p-5 text-sm text-[var(--fg)]/50">
            <MapPin className="h-4 w-4 text-accent" />
            يمكننا الترتيب لجلسات التصوير حسب موقعك والمواعيد المتاحة.
          </div>
        </aside>

        {/* النموذج */}
        <div>
          <ContactForm profileEmail={profile?.contact_email} />
        </div>
      </div>
    </div>
  );
}
