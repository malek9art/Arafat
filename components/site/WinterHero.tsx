"use client";

import dynamic from "next/dynamic";
import * as React from "react";
import {
  Clapperboard,
  ArrowRight,
  MapPin,
  CalendarDays,
  Snowflake,
  Sparkles,
} from "lucide-react";

import { WinterShader } from "./WinterShader";

// يُحمّل الكاميرا ثلاثية الأبعاد ديناميكيًا (خدمة جانب العميل فقط) لتجنب SSR.
const Camera3D = dynamic(
  () => import("./Camera3D").then((m) => m.Camera3D),
  {
    ssr: false,
    loading: () => (
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-[#ffa84d]" />
      </div>
    ),
  }
);

/** كشف إعداد «تقليل الحركة» لدى المستخدم. */
function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/**
 * هيرو تحريري مركزي — واجهة جديدة احترافية وعصرية من الجذور.
 *
 * التركيب:
 * - خلفية shader WebGL (ليل شتوي + أعمدة ضوئية) مع تعتيم سينمائي.
 * - شريط علوي محترف: شارة الإيفنت (يسار) + شارة BTS (يمين) — توازن.
 * - العنوان البارز متمركز في الأعلى بخط كبير وواضح.
 * - **الكاميرا ثلاثية الأبعاد كعنصر مركزي كبير** على ركيزة توهّج،
 *   تظهر كعنصر المنتج الرئيسي للهيرو.
 * - سطر داعم + زران متمركزين.
 * - شريط معلومات سفلي متناسق.
 * - لغة عربية بالكامل، RTL سليم، ومتوافق مع تقليل الحركة.
 */
export function WinterHero() {
  const reduced = useReducedMotion();

  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#030712]">
      {/* خلفية shader (WebGL أو إسقاط CSS) */}
      <WinterShader />

      {/* تعتيم سينمائي: تركيز مركزي مع تدرُّج الأطراف للاحترافية */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(130%_130%_at_50%_42%,transparent_0%,rgba(3,7,18,0.30)_58%,rgba(3,7,18,0.82)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-[#030712]/95 via-[#030712]/40 to-transparent" />
      {/* توهّج كهرمريّ خافت في الزاوية العلوية للعمق */}
      <div className="pointer-events-none absolute -top-44 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#ffa84d]/8 blur-[140px]" />

      {/* المحتوى الرئيسي — تركيب متمركز متوازن */}
      <div className="relative z-10 mx-auto flex h-full max-w-6xl flex-col items-center px-5 py-20 text-center sm:px-8 lg:h-[100svh] lg:justify-center lg:py-0">
        {/* ────────────────────── الشريط العلوي (الإيفنت + BTS) ────────────────────── */}
        <div
          className="flex w-full max-w-2xl items-center justify-between gap-3 animate-fade-in"
          style={{ animationDelay: "0.05s" }}
        >
          {/* ملصق الإيفنت */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4.5 py-2.5 backdrop-blur-md">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ffa84d] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ffa84d] shadow-[0_0_10px_#ffa84d]" />
            </span>
            <span className="text-sm font-medium tracking-wide text-white/90">
              تصوير ليل كالدويك
            </span>
            <span className="text-xs text-white/40">يناير – مارس</span>
          </div>

          {/* شارة BTS */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#66ebd6]/30 bg-[#66ebd6]/5 px-4 py-2 backdrop-blur-md">
            <Clapperboard className="h-3.5 w-3.5 text-[#66ebd6]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#66ebd6]">
              BTS
            </span>
            <span className="text-xs text-white/55">من وراء الكواليس</span>
          </div>
        </div>

        {/* ────────────────────── العنوان البارز ────────────────────── */}
        <h1
          className="font-display mt-7 max-w-4xl animate-fade-up text-[2.15rem] font-bold leading-[1.16] tracking-[-0.01em] text-white sm:text-[3rem] lg:text-[3.6rem]"
          style={{ animationDelay: "0.18s" }}
        >
          حيث تعلو{" "}
          <span className="bg-gradient-to-l from-white via-[#ffa84d] to-[#ff66b3] bg-clip-text text-transparent">
            أعمدة الضوء
          </span>{" "}
          فوق الصقيع
        </h1>

        {/* السطر الداعم — متمركز */}
        <p
          className="mt-5 max-w-xl animate-fade-up text-base leading-relaxed text-white/70 sm:text-lg"
          style={{ animationDelay: "0.3s" }}
        >
          رحلة شتوية محدودة إلى ليل كالدويك المتجمد — انضم إلى الرحلة،
          أو انتقل إلى ما وراء الكواليس لترى كيف تُلتقط أعمدة الضوء.
        </p>

        {/* ────────────────────── الكاميرا ثلاثية الأبعاد (العنصر المركزي) ────────────────────── */}
        <div
          className="animate-float-in relative mt-8 w-full max-w-lg sm:max-w-xl"
          style={{ animationDelay: reduced ? "0s" : "0.4s" }}
        >
          {/* ركيزة توهّج مركزية كبيرة — عنصر المنتج الرئيسي */}
          <div
            className={`pointer-events-none absolute inset-0 -z-10 ${reduced ? "" : "animate-spotlight-breathe"}`}
            style={{
              background:
                "radial-gradient(closest-side, rgba(255,168,77,0.28), rgba(255,168,77,0.10) 45%, transparent 74%)",
            }}
          />
          {/* توهّج تيل/أرجواني لعمق بصري */}
          <div
            className="pointer-events-none absolute inset-10 -z-10 blur-2xl"
            style={{
              background:
                "radial-gradient(closest-side, rgba(102,235,214,0.16), transparent 72%)",
            }}
          />
          {/* مساحة الكاميرا */}
          <div className="relative aspect-[4/3] w-full">
            <Camera3D />
          </div>
          {/* بطاقة تعليق مركزية احترافية */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#030712]/55 px-4.5 py-2 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffa84d] shadow-[0_0_8px_#ffa84d]" />
              <span className="text-[11px] font-medium tracking-wide text-white/75">
                الكاميرا ثلاثية الأبعاد · BTS
              </span>
            </div>
          </div>
        </div>

        {/* ────────────────────── الزرين — متمركزان ────────────────────── */}
        <div
          className="mt-7 flex flex-wrap items-center justify-center gap-4 animate-fade-up"
          style={{ animationDelay: "0.55s" }}
        >
          <a
            href="/contact"
            className="group inline-flex items-center gap-2.5 rounded-full bg-[#ffa84d] px-8 py-3.5 text-sm font-semibold text-[#030712] shadow-[0_12px_40px_-12px_rgba(255,168,77,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffb46a]"
          >
            انضم إلى رحلة الشتاء
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="/portfolio"
            className="group inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.03] px-8 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:border-[#66ebd6]/60 hover:bg-[#66ebd6]/10"
          >
            <Clapperboard className="h-4 w-4 text-[#66ebd6]" />
            من وراء الكواليس
          </a>
        </div>

        {/* ────────────────────── شريط معلومات سفلي متناسق ────────────────────── */}
        <div
          className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-white/60 animate-fade-up"
          style={{ animationDelay: "0.68s" }}
        >
          <span className="inline-flex items-center gap-1.5 font-medium text-white/85">
            <MapPin className="h-3.5 w-3.5 text-[#ffa84d]" /> كالدويك
          </span>
          <span className="hidden h-3 w-px bg-white/15 sm:block" />
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-[#ffa84d]" /> يناير – مارس
          </span>
          <span className="hidden h-3 w-px bg-white/15 sm:block" />
          <span className="inline-flex items-center gap-1.5">
            <Snowflake className="h-3.5 w-3.5 text-[#66ebd6]" /> −٢٠°م
          </span>
          <span className="hidden h-3 w-px bg-white/15 sm:block" />
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#ff66b3]" /> مقاعد محدودة
          </span>
        </div>
      </div>
    </section>
  );
}
