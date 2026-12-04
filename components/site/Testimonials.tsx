"use client";

import * as React from "react";
import { MessageSquareQuote, PenLine, Loader2, CheckCircle2, X } from "lucide-react";

import { Button, Label, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/Reveal";
import { StarRatingInput, StarsDisplay } from "@/components/ui/Stars";
import { submitTestimonial } from "@/lib/actions/testimonials";
import type { Testimonial } from "@/lib/types";
import { useI18n } from "./i18n";

const EVENT_KEYS = ["events", "bts", "celebrations", "conferences", "other"] as const;

/**
 * آراء العملاء — تُعرض الآراء المعتمدة من الإدارة فقط،
 * ويمكن لأي زائر إرسال رأيه ليُراجَع قبل النشر.
 */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = React.useState(false);
  const formRef = React.useRef<HTMLDivElement>(null);

  const eventLabel = (v: string | null) => {
    if (!v) return null;
    if (v === "other") return t("testi.event.other");
    if ((EVENT_KEYS as readonly string[]).includes(v)) return t(`s.${v}.name`);
    return v;
  };

  const dateFmt = React.useMemo(
    () => new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "ar-SA", { year: "numeric", month: "long" }),
    [locale]
  );

  const openForm = () => {
    setOpen(true);
    requestAnimationFrame(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      formRef.current?.querySelector<HTMLInputElement>("input[name=name]")?.focus({ preventScroll: true });
    });
  };

  return (
    <section id="testimonials" className="container-luxe scroll-mt-24 py-22 sm:py-28" aria-labelledby="testi-title">
      <Reveal>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            index="05"
            kicker={t("testi.kicker")}
            title={<span id="testi-title">{t("testi.title")}</span>}
          />
          {items.length > 0 && !open && (
            <Button variant="outline" onClick={openForm}>
              <PenLine className="h-4 w-4" aria-hidden />
              {t("testi.add")}
            </Button>
          )}
        </div>
      </Reveal>

      {items.length > 0 ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <figure className="flex h-full flex-col gap-5 rounded-3xl border border-fg/12 bg-bg/40 p-7 transition-colors duration-300 hover:border-accent/30">
                <div className="flex items-center justify-between">
                  <StarsDisplay
                    value={item.rating}
                    label={t("testi.ratingOf").replace("{n}", String(item.rating))}
                  />
                  <MessageSquareQuote className="h-6 w-6 text-accent/30" aria-hidden />
                </div>
                <blockquote className="flex-1 whitespace-pre-line text-base leading-loose text-fg/85" dir="auto">
                  “{item.message}”
                </blockquote>
                <figcaption className="border-t border-fg/10 pt-4">
                  <p className="font-medium text-fg" dir="auto">{item.name}</p>
                  <p className="mt-0.5 text-xs text-fg/55">
                    {[eventLabel(item.event_type), item.approved_at ? dateFmt.format(new Date(item.approved_at)) : null]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      ) : (
        !open && (
          <Reveal variant="up">
            <div className="relative overflow-hidden rounded-3xl border border-dashed border-fg/18 bg-bg/40 p-10 text-center sm:p-14">
              <MessageSquareQuote className="absolute -right-6 -top-6 h-28 w-28 text-accent/10" aria-hidden />
              <div className="mx-auto flex max-w-xl flex-col items-center gap-5">
                <p className="font-display text-xl font-medium leading-relaxed text-fg/85 sm:text-2xl">
                  {t("testi.empty")}
                </p>
                <p className="text-sm text-fg/60">{t("testi.emptySub")}</p>
                <Button variant="gold" onClick={openForm}>
                  <PenLine className="h-4 w-4" aria-hidden />
                  {t("testi.add")}
                </Button>
              </div>
            </div>
          </Reveal>
        )
      )}

      {open && (
        <div ref={formRef} className={items.length > 0 ? "mt-10" : ""}>
          <TestimonialForm onClose={() => setOpen(false)} />
        </div>
      )}
    </section>
  );
}

function TestimonialForm({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [rating, setRating] = React.useState(5);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState("");
  const [done, setDone] = React.useState("");

  const ratingLabels = [1, 2, 3, 4, 5].map((n) => t(`testi.rate.${n}`));

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setPending(true);
    try {
      const fd = new FormData(e.currentTarget);
      fd.set("rating", String(rating));
      const res = await submitTestimonial(fd);
      if (res.ok) setDone(res.message ?? t("testi.thanks"));
      else setError(res.error);
    } catch {
      setError(t("testi.error"));
    } finally {
      setPending(false);
    }
  };

  if (done) {
    return (
      <div role="status" className="flex flex-col items-center gap-4 rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-10 text-center">
        <CheckCircle2 className="h-10 w-10 text-emerald-500" aria-hidden />
        <p className="max-w-md text-base leading-relaxed text-fg/85">{done}</p>
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t("testi.close")}
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="relative rounded-3xl border border-fg/12 bg-bg/60 p-6 sm:p-10"
      aria-labelledby="testi-form-title"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t("testi.close")}
        className="absolute end-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-fg/50 transition hover:bg-fg/5 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <X className="h-4 w-4" />
      </button>

      <h3 id="testi-form-title" className="font-display text-xl font-semibold tracking-tight">
        {t("testi.formTitle")}
      </h3>
      <p className="mb-8 mt-2 text-sm text-fg/60">{t("testi.formSub")}</p>

      <div aria-live="polite">
        {error && (
          <div role="alert" className="mb-6 rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="testi-name">{t("testi.name")}</Label>
          <input id="testi-name" name="name" required minLength={2} maxLength={80} autoComplete="name" className="input-base" />
        </div>
        <div>
          <Label htmlFor="testi-event">{t("testi.event")}</Label>
          <select id="testi-event" name="event_type" defaultValue="" className="input-base">
            <option value="">{t("testi.event.none")}</option>
            {EVENT_KEYS.map((k) => (
              <option key={k} value={k}>
                {k === "other" ? t("testi.event.other") : t(`s.${k}.name`)}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <StarRatingInput value={rating} onChange={setRating} legend={t("testi.rating")} labels={ratingLabels} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="testi-message">{t("testi.message")}</Label>
          <textarea
            id="testi-message"
            name="message"
            required
            minLength={10}
            maxLength={1200}
            rows={5}
            className="input-base resize-y"
            placeholder={t("testi.messagePh")}
          />
        </div>
        {/* honeypot */}
        <div className="hidden" aria-hidden>
          <label>
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <label className="flex items-start gap-3 text-sm text-fg/70 sm:col-span-2">
          <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 shrink-0 accent-accent" />
          <span>{t("testi.consent")}</span>
        </label>
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Button type="submit" variant="gold" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {pending ? t("testi.sending") : t("testi.submit")}
        </Button>
        <p className="text-xs text-fg/50">{t("testi.reviewNote")}</p>
      </div>
    </form>
  );
}
