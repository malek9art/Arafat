"use client";

import * as React from "react";

import { ar, dicts, type Dict, type Locale, type SiteTexts } from "@/lib/i18n-dict";

export type { Locale };

const LOCALE_KEY = "locale";

interface I18nValue {
  locale: Locale;
  dir: "rtl" | "ltr";
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
}

const I18nContext = React.createContext<I18nValue | null>(null);

export function I18nProvider({
  children,
  overrides,
}: {
  children: React.ReactNode;
  /** نصوص معدّلة من لوحة التحكم تطغى على الافتراضية */
  overrides?: SiteTexts | null;
}) {
  const [locale, setLocaleState] = React.useState<Locale>("ar");

  React.useEffect(() => {
    const stored = (localStorage.getItem(LOCALE_KEY) as Locale) || "ar";
    if (stored === "en" || stored === "ar") setLocaleState(stored);
  }, []);

  React.useEffect(() => {
    const dir = locale === "en" ? "ltr" : "rtl";
    document.documentElement.lang = locale === "en" ? "en" : "ar";
    document.documentElement.dir = dir;
  }, [locale]);

  const setLocale = React.useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(LOCALE_KEY, l);
    } catch {
      /* تجاهل */
    }
  }, []);

  const t = React.useCallback(
    (key: string) => pick(overrides?.[locale], key) ?? dicts[locale][key] ?? dicts.ar[key] ?? key,
    [locale, overrides]
  );

  const value: I18nValue = {
    locale,
    dir: locale === "en" ? "ltr" : "rtl",
    setLocale,
    t,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

function pick(d: Dict | undefined, key: string): string | undefined {
  const v = d?.[key];
  return typeof v === "string" && v.trim() ? v : undefined;
}

export function useI18n(): I18nValue {
  const ctx = React.useContext(I18nContext);
  if (!ctx) {
    // أمان: قيمة افتراضية عربية عند استخدام خارج المزوّد
    return {
      locale: "ar",
      dir: "rtl",
      setLocale: () => {},
      t: (key: string) => ar[key] ?? key,
    };
  }
  return ctx;
}
