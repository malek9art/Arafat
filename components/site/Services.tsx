"use client";

import * as React from "react";
import {
  CalendarDays,
  Clapperboard,
  PartyPopper,
  Users,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

import { SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { useI18n } from "./i18n";
import { cn } from "@/lib/utils";
import { cardImageUrl, imageSrcSet } from "@/lib/images";

const SERVICES = [
  { key: "events", Icon: CalendarDays },
  { key: "bts", Icon: Clapperboard },
  { key: "celebrations", Icon: PartyPopper },
  { key: "conferences", Icon: Users },
] as const;

export type ServiceKey = (typeof SERVICES)[number]["key"];

export interface ServiceVisual {
  path: string;
  alt: string;
}

/**
 * الخدمات الأربع. الصورة المرافقة لكل خدمة تأتي من أعمال المصور الحقيقية
 * (أول صورة منشورة في التصنيف المطابق: events / bts / celebrations / conferences).
 * عند غيابها يُعرض بديل أيقوني مع وسم واضح "صورة مطلوبة" — دون صور مخزون.
 */
export function Services({
  visuals = {},
}: {
  visuals?: Partial<Record<ServiceKey, ServiceVisual>>;
}) {
  const { t } = useI18n();

  return (
    <section id="services" className="container-luxe py-22 sm:py-28">
      <Reveal>
        <SectionHeading
          index="01"
          kicker={t("services.kicker")}
          title={t("services.title")}
          className="mb-6"
        />
        <p className="mb-14 max-w-2xl prose-luxe">{t("services.intro")}</p>
      </Reveal>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SERVICES.map((service, i) => (
          <Reveal key={service.key} variant="up" delay={i * 80}>
            <article
              className={cn(
                "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-fg/12 bg-bg/50 p-7 transition-all duration-500 ease-out hover:-translate-y-1 focus-within:border-accent/40 hover:border-accent/30 hover:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)]"
              )}
            >
              {/* لوحة بصرية: صورة حقيقية من الأعمال أو بديل موسوم */}
              {visuals[service.key] ? (
                <div className="mb-6 aspect-[4/3] overflow-hidden rounded-2xl bg-fg/[0.04]">
                  <img
                    src={cardImageUrl(visuals[service.key]!.path, 700)}
                    srcSet={imageSrcSet(visuals[service.key]!.path)}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    alt={visuals[service.key]!.alt}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
              ) : (
                <div className="mb-6 flex aspect-[4/3] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-fg/15 bg-gradient-to-br from-accent/10 to-transparent">
                  <service.Icon className="h-9 w-9 text-accent" strokeWidth={1.4} aria-hidden />
                  <span className="text-2xs font-medium tracking-wide text-fg/65">
                    {t("services.imageNeeded")}
                  </span>
                </div>
              )}

              <div className="flex items-center gap-3">
                <span className="font-display text-sm text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-xl font-semibold tracking-tight text-fg">
                  {t(`s.${service.key}.name`)}
                </h3>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-fg/60">
                {t(`s.${service.key}.desc`)}
              </p>

              <Link
                href="/contact"
                className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-fg/70 transition-colors hover:text-accent"
              >
                {t("nav.book")}
                <span className="sr-only"> — {t(`s.${service.key}.name`)}</span>
                <ArrowLeft aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1 ltr:rotate-180" />
              </Link>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
