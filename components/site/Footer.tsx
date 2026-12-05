"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useI18n } from "./i18n";
import { SocialIcon } from "./SocialIcon";
import { platformMeta } from "@/lib/social";
import type { Profile, SocialLink } from "@/lib/types";

export function Footer({
  profile,
  socialLinks,
}: {
  profile: Profile | null;
  socialLinks: SocialLink[];
}) {
  const { t, locale } = useI18n();
  const pathname = usePathname();
  const year = new Date().getFullYear();

  const specialties = [
    t("s.events.name"),
    t("s.bts.name"),
    t("s.celebrations.name"),
    t("s.conferences.name"),
  ];

  const navLinks = [
    { href: "/", label: t("nav.home") },
    { href: "/portfolio", label: t("nav.work") },
    { href: "/about", label: t("nav.about") },
    { href: "/contact", label: t("nav.contact") },
  ];

  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="border-t border-fg/12 bg-bg">
      {/* سطر التخصصات — ثابت بلا حركة مستمرة */}
      <div className="border-b border-fg/12 py-5">
        <ul className="container-luxe flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
          {specialties.map((word) => (
            <li
              key={word}
              className="flex items-center gap-8 font-display text-sm font-medium tracking-wide text-fg/65"
            >
              <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-accent/60" />
              {word}
            </li>
          ))}
        </ul>
      </div>

      <div className="container-luxe py-16 sm:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          {/* الهوية */}
          <div className="flex flex-col gap-5">
            <Link
              href="/"
              className="font-display text-2xl font-semibold tracking-tight transition-colors hover:text-accent"
            >
              {profile?.full_name ?? "عرفات المقرعي"}
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-fg/65">
              {profile?.tagline ||
                "مصور فوتوغرافي يختزل الضوء واللحظة في صور تبقى أثرًا طويلًا."}
            </p>
            <p className="text-2xs font-medium uppercase tracking-widest text-fg/65">
              {t("hero.role")}
            </p>
          </div>

          {/* التنقل */}
          <div className="flex flex-col gap-4">
            <p className="text-2xs font-medium uppercase tracking-widest text-fg/65">
              {t("footer.browse")}
            </p>
            <ul className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-fg/60 transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* التواصل */}
          <div className="flex flex-col gap-4">
            <p className="text-2xs font-medium uppercase tracking-widest text-fg/65">
              {t("footer.social")}
            </p>
            <ul className="flex flex-col gap-3">
              {socialLinks.map((link) => {
                const meta = platformMeta(link.platform, link.url);
                return (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 text-sm text-fg/60 transition-colors hover:text-accent"
                    >
                      <SocialIcon platform={meta.key} className="h-4 w-4 shrink-0" />
                      <span className="link-underline">{locale === "en" ? meta.label : meta.labelAr}</span>
                    </a>
                  </li>
                );
              })}
              {profile?.whatsapp_url && (
                <li>
                  <a
                    href={profile.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline text-sm text-fg/60 transition-colors hover:text-accent"
                  >
                    {t("contact.whatsapp")}
                  </a>
                </li>
              )}
              {profile?.contact_email && (
                <li>
                  <a
                    href={`mailto:${profile.contact_email}`}
                    className="link-underline text-sm text-fg/60 transition-colors hover:text-accent"
                  >
                    {profile.contact_email}
                  </a>
                </li>
              )}
              {profile?.contact_phone && (
                <li>
                  <a
                    href={`tel:${profile.contact_phone}`}
                    className="link-underline text-sm text-fg/60 transition-colors hover:text-accent"
                  >
                    {profile.contact_phone}
                  </a>
                </li>
              )}
            </ul>
            {socialLinks.length === 0 &&
              !profile?.whatsapp_url &&
              !profile?.contact_email &&
              !profile?.contact_phone && (
                <p className="rounded-lg border border-dashed border-fg/20 px-3 py-2 text-xs text-fg/65">
                  {t("footer.contactNeeded")}
                </p>
              )}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-fg/12 pt-7 text-xs text-fg/65 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {profile?.full_name ?? "عرفات المقرعي"}. {t("footer.rights")}
          </p>
          <p className="font-display tracking-wide">{t("footer.designed")}</p>
        </div>
      </div>
    </footer>
  );
}
