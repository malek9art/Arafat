"use client";

import * as React from "react";
import { ChevronDown, RotateCcw, Save, Search, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/primitives";
import { updateSiteTexts } from "@/lib/actions/content";
import { actionErrorMessage } from "@/lib/client-image";
import { dicts, type Locale, type SiteTexts } from "@/lib/i18n-dict";
import { SITE_TEXT_GROUPS, SITE_TEXT_MAX } from "@/lib/site-texts";
import { cn } from "@/lib/utils";
import { useUnsavedWarning } from "./useUnsavedWarning";

type Values = Record<Locale, Record<string, string>>;

const LOCALES: { id: Locale; label: string; dir: "rtl" | "ltr" }[] = [
  { id: "ar", label: "العربية", dir: "rtl" },
  { id: "en", label: "English", dir: "ltr" },
];

const ALL_KEYS = SITE_TEXT_GROUPS.flatMap((g) => g.fields.map((f) => f.key));

function buildValues(overrides: SiteTexts | null | undefined): Values {
  const out: Values = { ar: {}, en: {} };
  for (const l of ["ar", "en"] as const) {
    for (const k of ALL_KEYS) out[l][k] = overrides?.[l]?.[k]?.trim() || dicts[l][k] || "";
  }
  return out;
}

export function SiteTextsEditor({ initial }: { initial: SiteTexts | null }) {
  const [locale, setLocale] = React.useState<Locale>("ar");
  const [saved, setSaved] = React.useState<Values>(() => buildValues(initial));
  const [values, setValues] = React.useState<Values>(() => buildValues(initial));
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState<Set<string>>(() => new Set([SITE_TEXT_GROUPS[0].id]));
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");

  const changed = React.useMemo(() => {
    const list: { locale: Locale; key: string }[] = [];
    for (const l of ["ar", "en"] as const)
      for (const k of ALL_KEYS) if (values[l][k] !== saved[l][k]) list.push({ locale: l, key: k });
    return list;
  }, [values, saved]);
  const dirty = changed.length > 0;
  useUnsavedWarning(dirty);

  const customizedCount = (l: Locale, keys: string[]) =>
    keys.filter((k) => values[l][k].trim() !== (dicts[l][k] ?? "")).length;

  const setValue = (key: string, value: string) =>
    setValues((v) => ({ ...v, [locale]: { ...v[locale], [key]: value } }));

  const toggleGroup = (id: string) =>
    setOpen((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const q = query.trim().toLowerCase();
  const groups = SITE_TEXT_GROUPS.map((g) => ({
    ...g,
    fields: q
      ? g.fields.filter(
          (f) =>
            f.label.toLowerCase().includes(q) ||
            values[locale][f.key].toLowerCase().includes(q) ||
            g.title.toLowerCase().includes(q)
        )
      : g.fields,
  })).filter((g) => g.fields.length > 0);

  const save = async () => {
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const res = await updateSiteTexts(values);
      if (!res.ok) {
        setError(res.error);
        if (res.key) {
          const group = SITE_TEXT_GROUPS.find((g) => g.fields.some((f) => f.key === res.key));
          if (group) setOpen((cur) => new Set(cur).add(group.id));
          requestAnimationFrame(() => {
            const el = document.getElementById(`txt-${res.key}`);
            el?.scrollIntoView({ behavior: "smooth", block: "center" });
            el?.focus({ preventScroll: true });
          });
        }
        return;
      }
      const next = buildValues(res.saved);
      setSaved(next);
      setValues(next);
      setSuccess("تم الحفظ — النصوص الجديدة ظاهرة الآن في الموقع.");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(actionErrorMessage(err, "تعذّر حفظ النصوص. حاول مرة أخرى."));
    } finally {
      setSaving(false);
    }
  };

  const dir = LOCALES.find((l) => l.id === locale)!.dir;

  return (
    <div className="space-y-6">
      {/* أدوات: اللغة + البحث */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="لغة النصوص" className="inline-flex rounded-full border border-fg/12 p-1">
          {LOCALES.map((l) => (
            <button
              key={l.id}
              type="button"
              role="tab"
              aria-selected={locale === l.id}
              onClick={() => setLocale(l.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm transition",
                locale === l.id ? "bg-accent font-medium text-on-accent" : "text-fg/65 hover:text-fg"
              )}
            >
              {l.label}
              <span className="ms-1.5 text-2xs opacity-75">({customizedCount(l.id, ALL_KEYS)})</span>
            </button>
          ))}
        </div>
        <label className="relative block sm:w-72">
          <span className="sr-only">ابحث في النصوص</span>
          <Search aria-hidden className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg/40" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث: قصة، حجز، واتساب…"
            className="input-base ps-9"
          />
        </label>
      </div>
      {locale === "en" && (
        <p className="rounded-xl border border-fg/10 bg-fg/[0.03] px-4 py-3 text-xs leading-relaxed text-fg/60">
          هذه النصوص تظهر عندما يختار الزائر اللغة الإنجليزية من زر اللغة في الموقع.
        </p>
      )}

      {error && (
        <div role="alert" className="sticky top-3 z-20 rounded-xl border border-red-500/40 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-lg dark:bg-red-950/95 dark:text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3 text-sm text-emerald-600 dark:text-emerald-400">
          {success}
        </div>
      )}

      {groups.length === 0 && (
        <p className="rounded-xl border border-dashed border-fg/15 px-4 py-8 text-center text-sm text-fg/55">
          لا توجد نصوص مطابقة لـ «{query}».
        </p>
      )}

      {/* المجموعات */}
      <div className="space-y-3">
        {groups.map((g) => {
          const isOpen = q ? true : open.has(g.id);
          const custom = customizedCount(locale, g.fields.map((f) => f.key));
          return (
            <section key={g.id} className="overflow-hidden rounded-2xl border border-fg/12 bg-bg/40">
              <button
                type="button"
                onClick={() => toggleGroup(g.id)}
                aria-expanded={isOpen}
                aria-controls={`grp-${g.id}`}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start transition hover:bg-fg/[0.03]"
              >
                <span>
                  <span className="block font-medium text-fg">{g.title}</span>
                  <span className="mt-0.5 block text-xs text-fg/50">{g.where}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  {custom > 0 && (
                    <span className="rounded-full bg-accent/15 px-2 py-0.5 text-2xs font-medium text-accent">
                      {custom} معدّل
                    </span>
                  )}
                  <ChevronDown aria-hidden className={cn("h-4 w-4 text-fg/50 transition-transform", isOpen && "rotate-180")} />
                </span>
              </button>

              {isOpen && (
                <div id={`grp-${g.id}`} className="space-y-5 border-t border-fg/10 px-5 py-5">
                  {g.hint && <p className="text-xs leading-relaxed text-fg/50">{g.hint}</p>}
                  {g.fields.map((f) => {
                    const value = values[locale][f.key];
                    const def = dicts[locale][f.key] ?? "";
                    const isCustom = value.trim() !== def;
                    const isChanged = value !== saved[locale][f.key];
                    const id = `txt-${f.key}`;
                    const common = {
                      id,
                      value,
                      dir,
                      maxLength: SITE_TEXT_MAX,
                      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                        setValue(f.key, e.target.value),
                      className: cn("input-base", isChanged && "border-accent/60"),
                    };
                    return (
                      <div key={f.key}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <label htmlFor={id} className="text-xs font-medium tracking-wide text-fg/70">
                            {f.label}
                          </label>
                          {isCustom && (
                            <button
                              type="button"
                              onClick={() => setValue(f.key, def)}
                              className="inline-flex shrink-0 items-center gap-1 text-2xs text-fg/50 transition hover:text-accent"
                              title={def}
                            >
                              <RotateCcw aria-hidden className="h-3 w-3" />
                              الافتراضي
                            </button>
                          )}
                        </div>
                        {f.long ? (
                          <textarea {...common} rows={3} className={cn(common.className, "min-h-0 resize-y leading-relaxed")} />
                        ) : (
                          <input {...common} type="text" />
                        )}
                        {!value.trim() && (
                          <p className="mt-1.5 text-2xs text-fg/45">فارغ — سيظهر النص الافتراضي: «{def}»</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* شريط الحفظ الثابت */}
      <div className="sticky bottom-3 z-20 mr-16 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-fg/12 bg-bg/95 px-4 py-3 shadow-lg backdrop-blur lg:mr-0">
        <p className="text-xs text-fg/60" aria-live="polite">
          {saving ? "جارٍ الحفظ…" : dirty ? `${changed.length} تغيير غير محفوظ` : "كل التغييرات محفوظة"}
        </p>
        <div className="flex items-center gap-2">
          {dirty && !saving && (
            <button
              type="button"
              onClick={() => setValues(saved)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs text-fg/60 transition hover:text-fg"
            >
              <Undo2 aria-hidden className="h-3.5 w-3.5" />
              تراجع
            </button>
          )}
          <Button type="button" variant="solid" size="md" onClick={save} disabled={saving || !dirty}>
            <Save className="h-4 w-4" />
            {saving ? "جارٍ الحفظ…" : "حفظ"}
          </Button>
        </div>
      </div>
    </div>
  );
}
