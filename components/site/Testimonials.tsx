"use client";

import * as React from "react";
import { MessageSquareQuote, CircleAlert } from "lucide-react";

import { SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { useI18n } from "./i18n";

/**
 * قسم الشهادات — يُعرض كمحتوى "قيد الإعداد" لأنه لم تُقدَّم أي شهادات بعد.
 * لا يُخترَع أي نص أو اسم أو صورة.
 */
export function Testimonials() {
  const { t } = useI18n();

  return (
    <section className="container-luxe py-22 sm:py-28">
      <Reveal>
        <SectionHeading
          index="05"
          kicker={t("testi.kicker")}
          title={t("testi.title")}
          className="mb-12"
        />
      </Reveal>

      <Reveal variant="up">
        <div className="relative overflow-hidden rounded-3xl border border-dashed border-fg/18 bg-bg/40 p-10 sm:p-14">
          <MessageSquareQuote className="absolute -right-6 -top-6 h-28 w-28 text-accent/10" />
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-5 text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-2xs font-medium uppercase tracking-widest text-accent">
              {t("testi.kicker")}
            </span>
            <p className="font-display text-xl font-medium leading-relaxed text-fg/80 sm:text-2xl">
              {t("testi.placeholder")}
            </p>
            <p className="inline-flex items-center gap-2 text-sm text-fg/65">
              <CircleAlert className="h-4 w-4 text-accent/70" />
              {t("testi.note")}
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
