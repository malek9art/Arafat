"use client";

import dynamic from "next/dynamic";
import {
  Clapperboard,
  ArrowRight,
  MapPin,
  CalendarDays,
  Snowflake,
  Sparkles,
  ChevronDown,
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

/**
 * هيرو سينمائي تحريري — رحلة التصوير الفوتوغرافي في ليل شتاء «كالدويـك».
 *
 * التصميم (عصري واحترافي):
 * - خلفية shader WebGL (ليل شتوي + أعمدة ضوئية).
 * - تركيب تحريري مفتوح: عمود نصّي متوازن يحمل تأكيد **الإيفنت** و**BTS**،
 *   مع كاميرا ثلاثية الأبعاد **عائمة متوهّجة** (لا إطار صلب) تندمج في المشهد
 *   كعنصر منتج راقٍ — على الكمبيوتر تظهر على اليسار، وعلى الجوال تحت النص.
 * - تفاصيل دقيقة: ملصق علوي، عنوانان قويان، زران، شريط معلومات بخطوط رقيقة،
 *   ومؤشر تمرير سفلي. لغة عربية بالكامل، RTL سليم، ومتوافق مع تقليل الحركة.
 */
export function WinterHero() {
  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#030712]">
      {/* خلفية shader (WebGL أو إسقاط CSS) */}
      <WinterShader />

      {/* ستار تعتيم احترافي: تركيز على جهة النص لضمان الوضوح، مع لمسة سينمائية */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_110%_at_82%_38%,rgba(3,7,18,0.88)_0%,rgba(3,7,18,0.46)_40%,rgba(3,7,18,0.12)_68%,transparent_86%)] lg:bg-[radial-gradient(100%_100%_at_90%_50%,rgba(3,7,18,0.9)_0%,rgba(3,7,18,0.42)_44%,rgba(3,7,18,0.1)_72%,transparent_90%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#030712]/95 via-[#030712]/40 to-transparent" />
      {/* لمسة توهّج كهرمريّ خافتة في الزاوية العلوية للاحترافية */}
      <div className="pointer-events-none absolute -top-40 right-10 h-80 w-80 rounded-full bg-[#ffa84d]/10 blur-[120px]" />

      {/* المحتوى الرئيسي */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col px-5 py-28 sm:px-8 lg:h-[100svh] lg:items-center lg:justify-center lg:gap-12 lg:px-16">
        {/* ────────────────────── عمود النص (الجهة اليمنى في RTL) ────────────────────── */}
        <div className="flex w-full max-w-2xl flex-col items-start gap-7 lg:max-w-xl">
          {/* الشارة العلوية — احترافية */}
          <div
            className="inline-flex animate-fade-in items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-white/55"
            style={{ animationDelay: "0.05s" }}
          >
            <span className="h-px w-8 bg-gradient-to-l from-[#ffa84d] to-transparent" />
            رحلة تصوير شتوية
          </div>

          {/* ملصق الإيفنت (حدث التصوير الشتوي) */}
          <div
            className="inline-flex animate-fade-in items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 backdrop-blur-md"
            style={{ animationDelay: "0.12s" }}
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

          {/* العنوان الرئيسي — قوي ومتوازن */}
          <h1
            className="font-display animate-fade-up text-[2.1rem] font-bold leading-[1.14] tracking-[-0.01em] text-white sm:text-[2.7rem] lg:text-[3.25rem]"
            style={{ animationDelay: "0.22s" }}
          >
            حيث تعلو{" "}
            <span className="bg-gradient-to-l from-white via-[#ffa84d] to-[#ff66b3] bg-clip-text text-transparent">
              أعمدة الضوء
            </span>{" "}
            فوق الصقيع
          </h1>

          {/* السطر الداعم — يربط الإيفنت بـ BTS */}
          <p
            className="animate-fade-up max-w-lg text-base leading-relaxed text-white/70 sm:text-lg"
            style={{ animationDelay: "0.34s" }}
          >
            رحلة شتوية محدودة إلى ليل كالدويك المتجمد — انضم إلى الرحلة،
            أو انتقل إلى ما وراء الكواليس لترى كيف تُلتقط أعمدة الضوء.
          </p>

          {/* الزرين: انضمام الإيفنت + دخول BTS */}
          <div
            className="flex flex-wrap items-center gap-4 pt-1 animate-fade-up"
            style={{ animationDelay: "0.46s" }}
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

          {/* شريط معلومات الإيفنت — خطوط رقيقة واحترافية */}
          <div
            className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-5 text-xs text-white/60 animate-fade-up"
            style={{ animationDelay: "0.58s" }}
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

        {/* ────────────── كاميرا ثلاثية الأبعاد عائمة متوهّجة ─────────────── */}
        <div
          className="animate-fade-in relative w-full max-w-sm sm:max-w-md lg:max-w-[27rem]"
          style={{ animationDelay: "0.5s" }}
        >
          {/* وهج توهّج كبير حول الكاميرا — يندمج في المشهد بدون إطار صلب */}
          <div
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(closest-side, rgba(255,168,77,0.22), rgba(255,168,77,0.08) 45%, transparent 75%)",
            }}
          />
          {/* طبقة توهّج تيل/أرجواني خلفية لعمق بصري */}
          <div
            className="pointer-events-none absolute inset-6 -z-10 blur-2xl"
            style={{
              background:
                "radial-gradient(closest-side, rgba(102,235,214,0.14), transparent 70%)",
            }}
          />
          {/* مساحة الكاميرا */}
          <div className="relative aspect-[4/3.2] w-full">
            <Camera3D />
          </div>
          {/* بطاقة تعليق احترافية بخط دقيق */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-[#030712]/55 px-4 py-2 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#66ebd6] shadow-[0_0_8px_#66ebd6]" />
              <span className="text-[11px] font-medium tracking-wide text-white/75">
                الكاميرا ثلاثية الأبعاد · BTS
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* مؤشر التمرير السفلي — احترافي */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex justify-center animate-fade-in"
        style={{ animationDelay: "0.8s" }}
      >
        <span className="inline-flex flex-col items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/40">
          روابط
          <span className="flex h-9 w-5 items-start justify-center rounded-full border border-white/15 p-1">
            <span className="h-1.5 w-1 animate-bounce rounded-full bg-white/50" />
          </span>
        </span>
      </div>
    </section>
  );
}
