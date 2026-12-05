"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowDown, Camera } from "lucide-react";

import { Button } from "@/components/ui/primitives";
import { useI18n } from "./i18n";
import { cardImageUrl, imageSrcSet } from "@/lib/images";
import { cn } from "@/lib/utils";

interface PhotographyHeroProps {
  name: string;
  /** المسمى المهني من «محتوى الموقع» (مثل: مصور فيديو) */
  kicker?: string | null;
  statement?: string | null;
  role?: string | null;
  heroImages: string[];
  portrait: string;
}

/**
 * بطل سينمائي فاخر:
 * - خلفية داكنة بسيطة (تدرّج + حبيبات + توهّج مقيد) دون WebGL.
 * - جسم عدسة/كاميرا تجريدي (CSS/SVG) ثابت بلا دوران مستمر.
 * - إطارات صور زجاجية عائمة بانعكاسات مقيدة وحركة بارالاكس خفيفة.
 * - كل الحركة متوقفة عند تفعيل prefers-reduced-motion.
 */
export function PhotographyHero({
  name,
  kicker,
  statement,
  role,
  heroImages,
  portrait,
}: PhotographyHeroProps) {
  const { t, locale } = useI18n();
  const [reduced, setReduced] = React.useState(false);
  const [active, setActive] = React.useState(0);
  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const frameRef = React.useRef<HTMLDivElement | null>(null);
  const lensRef = React.useRef<HTMLDivElement | null>(null);

  const hasImages = heroImages.length > 0;

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // لا تدوير تلقائي للصور (تجنّب الحركة المستمرة — WCAG 2.2.2)؛
  // ينتقل الزائر بين الصور المختارة يدويًا عبر المؤشرات.

  // بارالاكس خفيف بحركة المؤشر — متوقف عند تقليل الحركة
  React.useEffect(() => {
    if (reduced) return;
    const stage = stageRef.current;
    if (!stage) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      const cx = (e.clientX - rect.left) / rect.width - 0.5;
      const cy = (e.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (frameRef.current) {
          frameRef.current.style.transform = `translate3d(${cx * -18}px, ${
            cy * -14
          }px, 0)`;
        }
        if (lensRef.current) {
          lensRef.current.style.transform = `translate3d(${cx * 26}px, ${
            cy * 20
          }px, 0)`;
        }
      });
    };
    stage.addEventListener("pointermove", onMove);
    return () => {
      stage.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <section
      ref={stageRef}
      className="dark relative flex min-h-[100svh] w-full items-center overflow-hidden bg-ink-950 text-white"
    >
      {/* ── خلفية سينمائية متعددة الطبقات ── */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_120%_at_70%_-10%,#0c1a3a_0%,#070f25_45%,#04081a_100%)]" />
      {/* توهّج دافئ مقيد أعلى اليمين (RTL) */}
      <div className="pointer-events-none absolute -right-[10%] -top-[15%] h-[60vh] w-[70vw] rounded-full bg-[radial-gradient(closest-side,rgba(255,168,77,0.18),transparent_70%)] blur-3xl" />
      {/* توهّج بارد خافت أسفل اليسار */}
      <div className="pointer-events-none absolute -bottom-[20%] -left-[12%] h-[55vh] w-[70vw] rounded-full bg-[radial-gradient(closest-side,rgba(120,160,210,0.12),transparent_70%)] blur-3xl" />
      {/* حبيبات فيلم خفيفة */}
      <div className="grain pointer-events-none absolute inset-0 opacity-[0.06]" />
      {/* ستار تعتيم سفلي لوضوح النص */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-ink-950 via-ink-950/60 to-transparent" />

      {/* صور مميِّزة مُختارة كخلفية كاملة عند توفّرها */}
      {hasImages && (
        <div className="absolute inset-0" aria-hidden>
          {heroImages.map((path, i) => (
            <img
              key={path}
              src={cardImageUrl(path, 1920)}
              srcSet={imageSrcSet(path)}
              sizes="100vw"
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "low"}
              decoding="async"
              className={cn(
                "absolute inset-0 h-full w-full object-cover object-[50%_30%] transition-opacity duration-700 ease-out",
                i === active ? "opacity-100" : "opacity-0"
              )}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/65 to-ink-950/45" />
          <div className="vignette absolute inset-0" />
        </div>
      )}

      {/* ── الطبقة المرئية: العدسة + الإطارات العائمة (بديل تجريدي) ── */}
      {!hasImages && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 hidden md:block"
        >
        {/* إطارات زجاجية عائمة */}
        <div ref={frameRef} className="absolute inset-0 transition-transform duration-500 ease-out will-change-transform">
          <div className="absolute right-[8%] top-[16%] h-44 w-32 rotate-[6deg] overflow-hidden rounded-xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-sm sm:h-56 sm:w-40">
            <img
              src={portrait}
              alt=""
              className={cn(
                "h-full w-full object-cover opacity-80",
                !reduced && "animate-fade-in"
              )}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/50 to-transparent" />
          </div>
          <div className="absolute left-[10%] top-[24%] h-36 w-28 -rotate-[8deg] overflow-hidden rounded-xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-sm sm:h-48 sm:w-36">
            <div className="h-full w-full bg-[linear-gradient(135deg,rgba(255,168,77,0.25),rgba(120,160,210,0.12))]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/50 to-transparent" />
          </div>
          <div className="absolute bottom-[14%] right-[18%] h-32 w-24 rotate-[4deg] overflow-hidden rounded-xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-sm sm:h-40 sm:w-32">
            <div className="h-full w-full bg-[linear-gradient(135deg,rgba(120,160,210,0.22),rgba(255,168,77,0.12))]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/50 to-transparent" />
          </div>
        </div>

        {/* جسم العدسة/الكاميرا التجريدي */}
        <div
          ref={lensRef}
          className="absolute right-[14%] top-1/2 -translate-y-1/2 transition-transform duration-500 ease-out will-change-transform"
        >
          <LensObject reduced={reduced} />
        </div>
      </div>
      )}

      {/* ── المحتوى النصي ── */}
      <div className="container-luxe relative z-10 flex w-full flex-col items-start gap-7 py-28 sm:py-32">
        <div className="flex items-center gap-3 text-white/65">
          <span className="h-px w-10 bg-white/30" />
          <span className="text-2xs font-medium uppercase tracking-[0.3em]">
            {(locale === "ar" && kicker?.trim()) || t("hero.kicker")}
          </span>
        </div>

        <h1 className="font-display max-w-4xl text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.25rem]">
          {name}
        </h1>

        <p className="max-w-xl text-lg leading-relaxed text-white/75 sm:text-xl">
          {statement || t("hero.statement")}
        </p>

        <p className="text-xs font-medium tracking-[0.2em] text-accent">
          {role || t("hero.role")}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-4">
          <Link href="/portfolio">
            <Button size="lg" variant="gold">
              {t("hero.cta1")}
            </Button>
          </Link>
          <Link href="/contact">
            <Button
              size="lg"
              variant="outline"
              className="border-white/30 text-white hover:border-white/70 hover:bg-white/5"
            >
              {t("hero.cta2")}
            </Button>
          </Link>
        </div>

        {/* صور مميِّزة متغيّرة (إن وُجدت) */}
        {hasImages && (
          <div className="mt-6 flex items-center gap-3">
            <span className="text-2xs font-medium uppercase tracking-[0.3em] text-white/65">
              {t("feat.kicker")}
            </span>
            <span className="h-px w-10 bg-white/20" />
            <div className="flex items-center gap-2">
              {heroImages.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`${t("feat.title")} ${i + 1}`}
                  aria-pressed={i === active}
                  onClick={() => setActive(i)}
                  className="flex h-6 items-center"
                >
                  <span
                    className={cn(
                      "block h-1 rounded-full transition-all duration-300",
                      i === active ? "w-9 bg-accent" : "w-3 bg-white/50"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* مؤشر التمرير */}
      <a
        href="#services"
        aria-label={t("hero.scroll")}
        className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/65 transition hover:text-white sm:flex"
      >
        <span className="text-2xs uppercase tracking-[0.3em]">{t("hero.scroll")}</span>
        <span className="flex h-9 w-5 items-start justify-center rounded-full border border-white/30 p-1">
          <ArrowDown className="h-3 w-3" aria-hidden />
        </span>
      </a>
    </section>
  );
}

/** عدسة تجريدية مرسومة بـ CSS/SVG — ثابتة؛ العمق يأتي من البارالاكس الخفيف فقط */
function LensObject({ reduced }: { reduced: boolean }) {
  return (
    <div className="relative h-64 w-64 sm:h-80 sm:w-80">
      <div
        className={cn(
          "absolute inset-0 rounded-full border border-white/10 bg-white/[0.03] backdrop-blur-sm",
          !reduced && "animate-fade-in"
        )}
        style={{
          boxShadow:
            "0 30px 80px -30px rgba(0,0,0,0.7), inset 0 0 60px rgba(255,168,77,0.06)",
        }}
      />
      <div className="absolute inset-8 rounded-full border border-white/10 bg-[radial-gradient(circle_at_35%_30%,rgba(255,168,77,0.25),rgba(8,15,37,0.9))]" />
      <div className="absolute inset-14 rounded-full border border-white/10 bg-[radial-gradient(circle_at_40%_35%,rgba(255,255,255,0.18),rgba(4,8,26,0.95))]" />
      {/* شفرات العدسة */}
      <svg
        viewBox="0 0 200 200"
        className={cn(
          "absolute inset-0 h-full w-full text-white/10",
          !reduced && "animate-fade-in"
        )}
        fill="none"
      >
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          const r1 = 92;
          const r2 = 40;
          const x1 = 100 + Math.cos(a) * r1;
          const y1 = 100 + Math.sin(a) * r1;
          const x2 = 100 + Math.cos(a + 0.6) * r2;
          const y2 = 100 + Math.sin(a + 0.6) * r2;
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="currentColor"
              strokeWidth="1.2"
            />
          );
        })}
      </svg>
      <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_18px_4px_rgba(255,168,77,0.6)]" />
      <Camera className="absolute -bottom-3 -left-3 h-7 w-7 rounded-full border border-white/10 bg-ink-950 p-1.5 text-accent" />
    </div>
  );
}
