"use client";

import * as React from "react";
import { MessageCircle, ClipboardList, Camera, PackageCheck } from "lucide-react";

import { SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { useI18n } from "./i18n";

const STEPS = [
  { key: "1", Icon: MessageCircle },
  { key: "2", Icon: ClipboardList },
  { key: "3", Icon: Camera },
  { key: "4", Icon: PackageCheck },
] as const;

export function BookingProcess() {
  const { t } = useI18n();

  return (
    <section className="border-y border-fg/12 bg-bg/40">
      <div className="container-luxe py-22 sm:py-28">
        <Reveal>
          <SectionHeading
            index="04"
            kicker={t("book.kicker")}
            title={t("book.title")}
            className="mb-14"
          />
        </Reveal>

        <ol className="grid gap-px overflow-hidden rounded-3xl border border-fg/12 bg-fg/12 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <Reveal key={step.key} variant="up" delay={i * 90}>
              <li className="group relative flex h-full flex-col gap-5 bg-bg p-7 transition-colors duration-500 hover:bg-fg/[0.02] sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="font-display text-3xl font-semibold text-accent/80">
                    {step.key}
                  </span>
                  <step.Icon
                    className="h-6 w-6 text-fg/65 transition-colors duration-500 group-hover:text-accent"
                    strokeWidth={1.5}
                  />
                </div>
                <h3 className="font-display text-lg font-semibold tracking-tight text-fg">
                  {t(`book.${step.key}.name`)}
                </h3>
                <p className="text-sm leading-relaxed text-fg/60">
                  {t(`book.${step.key}.desc`)}
                </p>
                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute left-0 top-1/2 hidden h-px w-8 -translate-y-1/2 bg-fg/15 lg:block"
                  />
                )}
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
