"use client";

import * as React from "react";
import { Languages } from "lucide-react";

import { useI18n, type Locale } from "./i18n";
import { cn } from "@/lib/utils";

export function LanguageToggle({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  const next: Locale = locale === "ar" ? "en" : "ar";

  return (
    <button
      type="button"
      onClick={() => setLocale(next)}
      aria-label={t("nav.lang")}
      title={t("nav.lang")}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border border-fg/15 px-3 text-xs font-medium tracking-wide text-fg/70 transition hover:border-accent/40 hover:text-accent",
        className
      )}
    >
      <Languages className="h-4 w-4" />
      <span>{locale === "ar" ? "EN" : "ع"}</span>
    </button>
  );
}
