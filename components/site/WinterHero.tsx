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

/** بارالاكس بسيط يتبع المؤشر — يمنح عمقًا سينمائيًا للكاميرا والهالة. */
function usePointerParallax(strength = 18) {
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });
  const reduced = useReducedMotion();

  React.useEffect(() => {
    if (reduced || typeof window === "undefined") return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = (e.clientX / window.innerWidth - 0.5) * 2;
        const y = (e.clientY / window.innerHeight - 0.5) * 2;
        setOffset({ x: x * strength, y: y * strength });
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduced, strength]);

  return offset;
}

/**
 * هيرو «سينيما ستيج» — مفهوم تصميم وأنميشن جديد من الجذور.
 *
 * الفكرة: كاميرا ثلاثية الأبعاد كعنصر مركزي على «ركيزة مضاءة» (spotlight stage)،
 * مع تركيب سينمائي تحريري:
 * - العنوان يُكشف سطرًا بسطر بتقنية clip-reveal (أنميشن حركي).
 * - عناصر تظهر بترتيب متدرج (staggered) بلمسة سينمائية.
 * - هالة spotlight تتنفس، وبارالاكس مؤشر يمنح عمقًا تفاعليًا.
 * - يُحافظ على تأكيد **الإيفنت** و**BTS**، والخلفية shader، والكاميرا.
 * - لغة عربية بالكامل، RTL سليم، ومتوافق مع تقليل الحركة.
 */
export function WinterHero() {
  const reduced = useReducedMotion();
  const { x, y } = usePointerParallax(16);

  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#030712]">
      {/* خلفية shader (WebGL أو إسقاط CSS) */}
      <WinterShader />

      {/* ستار تعتيم سينمائي: تركيز قوي على مركز المشهد مع تدرُّج أطراف */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_120%_at_50%_46%,transparent_0%,rgba(3,7,18,0.35)_55%,rgba(3,7,18,0.86)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#030712]/95 via-[#030712]/50 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-[#030712]/70 to-transparent" />

      {/* ────────────────────── المحتوى ────────────────────── */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col px-5 py-28 sm:px-8 lg:h-[100svh] lg:items-center lg:justify-center lg:px-16">
        {/* ===== عمود النص (الجهة اليمنى في RTL) ===== */}
        <div className="flex w-full max-w-2xl flex-col items-start gap-7 lg:max-w-xl">
          {/* الشارة العلوية — خط يرسم نفسه */}
          <div
            className="inline-flex animate-fade-in items-center gap-3 text-[11px] font-medium uppercase tracking-[0.32em] text-white/55"
            style={{ animationDelay: "0.05s" }}
          >
            <span className="relative inline-block h-px w-10 overflow-hidden bg-white/20">
              <span
                className={`absolute inset-y-0 left-0 bg-[#ffa84d] ${reduced ? "" : "animate-draw-line"}`}
                style={{ width: "100%" }}
              />
            </span>
            رحلة تصوير شتوية
          </div>

          {/* ملصق الإيفنت (حدث التصوير الشتوي) */}
          <div
            className="inline-flex animate-fade-in items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 backdrop-blur-md"
            style={{ animationDelay: "0.15s" }}
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ffa84d] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ffa84d] shadow-[0_0_10px_#ffa84d]" />
            </span>
            <span className="text-sm font-medium tracking-wide text-white/90">
              تصوير ليل كالدويك
            </span>
            <span className="text-xs text-white/40">· يناير – مارس</span>
          </div>

          {/* العنوان — يُكشف سطرًا بسطر (clip-reveal) */}
          <h1 className="font-display text-[2.1rem] font-bold leading-[1.16] tracking-[-0.01em] text-white sm:text-[2.7rem] lg:text-[3.3rem]">
            <span className="block overflow-hidden">
              <span
                className={`block ${reduced ? "" : "animate-line-reveal"}`}
                style={{ animationDelay: "0.3s" }}
              >
                حيث تعلو
              </span>
            </span>
            <span className="block overflow-hidden">
              <span
                className={`block bg-gradient-to-l from-white via-[#ffa84d] to-[#ff66b3] bg-clip-text text-transparent ${reduced ? "" : "animate-line-reveal"}`}
                style={{ animationDelay: "0.44s" }}
              >
                أعمدة الضوء
              </span>
            </span>
            <span className="block overflow-hidden">
              <span
                className={`block ${reduced ? "" : "animate-line-reveal"}`}
                style={{ animationDelay: "0.58s" }}
              >
                فوق الصقيع
              </span>
            </span>
          </h1>

          {/* السطر الداعم — يربط الإيفنت بـ BTS */}
          <p
            className="animate-fade-up max-w-lg text-base leading-relaxed text-white/70 sm:text-lg"
            style={{ animationDelay: reduced ? "0s" : "0.7s" }}
          >
            رحلة شتوية محدودة إلى ليل كالدويك المتجمد — انضم إلى الرحلة،
            أو انتقل إلى ما وراء الكواليس لترى كيف تُلتقط أعمدة الضوء.
          </p>

          {/* الزرين: انضمام الإيفنت + دخول BTS */}
          <div
            className="flex flex-wrap items-center gap-4 pt-1 animate-fade-up"
            style={{ animationDelay: reduced ? "0s" : "0.82s" }}
          >
            <a
              href="/contact"
              className="group inline-flex items-center gap-2.5 rounded-full bg-[#ffa84d] px-7 py-3.5 text-sm font-semibold text-[#030712] shadow-[0_12px_40px_-12px_rgba(255,168,77,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffb46a]"
            >
              انضم إلى رحلة الشتاء
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="/portfolio"
              className="group inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/[0.03] px-7 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:border-[#66ebd6]/60 hover:bg-[#66ebd6]/10"
            >
              <Clapperboard className="h-4 w-4 text-[#66ebd6]" />
              من وراء الكواليس
            </a>
          </div>

          {/* شريط معلومات الإيفنت — خطوط رقيقة فاصلة */}
          <div
            className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-5 text-xs text-white/60 animate-fade-up"
            style={{ animationDelay: reduced ? "0s" : "0.94s" }}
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

        {/* ===== الكاميرا على ركيزة مضاءة (spotlight stage) ===== */}
        <div
          className="animate-float-in relative w-full max-w-sm sm:max-w-md lg:max-w-[28rem]"
          style={{
            animationDelay: reduced ? "0s" : "0.35s",
            transform: `translate3d(${x}px, ${y}px, 0)`,
            transition: "transform 0.5s cubic-bezier(0.22,1,0.36,1)",
          }}
        >
          {/* هالة spotlight تتنفس — الركيزة المضاءة */}
          <div
            className={`pointer-events-none absolute inset-0 -z-10 ${reduced ? "" : "animate-spotlight-breathe"}`}
            style={{
              background:
                "radial-gradient(closest-side, rgba(255,168,77,0.30), rgba(255,168,77,0.10) 42%, transparent 72%)",
            }}
          />
          {/* طبقة توهّج تيل/أرجواني لعمق بصري سينمائي */}
          <div
            className="pointer-events-none absolute inset-8 -z-10 blur-2xl"
            style={{
              background:
                "radial-gradient(closest-side, rgba(102,235,214,0.18), transparent 70%)",
            }}
          />
          {/* شعاع ضوء عمودي يمر خلف الكاميرا — لمسة سينمائية */}
          <div
            className="pointer-events-none absolute -top-10 bottom-10 left-1/2 -z-10 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/15 to-transparent"
            aria-hidden
          />
          {/* مساحة الكاميرا */}
          <div className="relative aspect-[4/3.2] w-full">
            <Camera3D />
          </div>
          {/* بطاقة تعليق سينمائية */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#030712]/55 px-4 py-2 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffa84d] shadow-[0_0_8px_#ffa84d]" />
              <span className="text-[11px] font-medium tracking-wide text-white/75">
                الكاميرا ثلاثية الأبعاد · BTS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* مؤشر التمرير السفلي — أنميشن رسم الخط */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center animate-fade-in"
        style={{ animationDelay: reduced ? "0s" : "1.1s" }}
      >
        <span className="inline-flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/40">
          تصفّح
          <span className="flex h-9 w-5 items-start justify-center rounded-full border border-white/15 p-1">
            <span className="h-1.5 w-1 animate-bounce rounded-full bg-white/50" />
          </span>
        </span>
      </div>
    </section>
  );
}
