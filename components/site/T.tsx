"use client";

import { useI18n } from "./i18n";

/** نص واجهة قابل للترجمة داخل مكوّنات الخادم: <T k="about.title" /> */
export function T({ k }: { k: string }) {
  const { t } = useI18n();
  return <>{t(k)}</>;
}
