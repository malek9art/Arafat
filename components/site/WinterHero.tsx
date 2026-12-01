"use client";

import dynamic from "next/dynamic";
import {
  Clapperboard,
  ArrowRight,
  MapPin,
  CalendarDays,
  Snowflake,
  Sparkles,
  Camera,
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
 * هيرو احترافي وعصري — رحلة التصوير الفوتوغرافي في ليل شتاء «كالدويـك».
 *
 * التصميم:
 * - خلفية shader WebGL (ليل شتوي + أعمدة ضوئية).
 * - عمود نصّي (يسار/أعلى) يحمل تأكيد **الإيفنت** (ملصق الحدث، عنوان، سطر داعم،
 *   زر الانضمام، شريط معلومات) وتأكيد **BTS** (شارة، زر «من وراء الكواليس»).
 * - صندوق عرض احترافي للكاميرا ثلاثية الأبعاد (stage): إطار دائري مُظلّل،
 *   توهّج خلفيّ، وظل تماس أرضي — كل ذلك على الكمبيوتر يظهر beside النص،
 *   وعلى الجوال يظهر ك panel منسق تحت النص.
 * - لغة عربية بالكامل، اتجاه RTL سليم، ومتوافق مع تقليل الحركة.
 */
export function WinterHero() {
  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#030712]">
      {/* خلفية shader (WebGL أو إسقاط CSS) */}
      <WinterShader />

      {/* ستار تعتيم احترافي: تركيز قوي على جهة النص لضمان الوضوح */}
      <div className="pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_90%_at_18%_42%,rgba(3,7,18,0.86)_0%,rgba(3,7,18,0.42)_42%,rgba(3,7,18,0)_72%)] lg:bg-[radial-gradient(90%_80%_at_8%_50%,rgba(3,7,18,0.88)_0%,rgba(3,7,18,0.4)_46%,rgba(3,7,18,0)_76%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#030712]/90 to-transparent" />

      {/* المحتوى الرئيسي: عمود نصّي + صندوق عرض الكاميرا */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col items-center justify-center gap-12 px-5 py-24 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:px-16 lg:py-0">
        {/* ────────────────────── عمود النص ────────────────────── */}
        <div className="flex w-full max-w-xl flex-col items-start gap-6 lg:max-w-md">
          {/* ملصق الإيفنت (حدث التصوير الشتوي) */}
          <div
            className="inline-flex animate-fade-in items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 backdrop-blur-md"
            style={{ animationDelay: "0.05s" }}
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

          {/* شارة BTS — من وراء الكواليس */}
          <div
            className="inline-flex animate-fade-in items-center gap-2 rounded-full border border-[#66ebd6]/30 bg-[#66ebd6]/5 px-4 py-1.5 backdrop-blur-md"
            style={{ animationDelay: "0.15s" }}
          >
            <Clapperboard className="h-3.5 w-3.5 text-[#66ebd6]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#66ebd6]">
              BTS
            </span>
            <span className="text-xs text-white/55">من وراء الكواليس</span>
          </div>

          {/* العنوان الرئيسي */}
          <h1
            className="font-display animate-fade-up text-[2rem] font-semibold leading-[1.22] tracking-[-0.01em] text-white sm:text-[2.6rem] lg:text-[3.1rem]"
            style={{ animationDelay: "0.25s" }}
          >
            حيث تعلو <span className="bg-gradient-to-r from-white via-[#ffa84d] to-[#ff66b3] bg-clip-text text-transparent">أعمدة الضوء</span> عند عشرين تحت الصفر
          </h1>

          {/* السطر الداعم — يربط الإيفنت بـ BTS */}
          <p
            className="animate-fade-up text-base leading-relaxed text-white/72 sm:text-lg"
            style={{ animationDelay: "0.4s" }}
          >
            رحلة شتوية محدودة إلى ليل كالدويك المتجمد — انضم إلى الرحلة،
            أو انتقل إلى ما وراء الكواليس لترى كيف تُلتقط أعمدة الضوء.
          </p>

          {/* الزرين: انضمام الإيفنت + دخول BTS */}
          <div
            className="flex flex-wrap items-center gap-4 pt-1 animate-fade-up"
            style={{ animationDelay: "0.5s" }}
          >
            <a
              href="/contact"
              className="group inline-flex items-center gap-2 rounded-full bg-[#ffa84d] px-7 py-3.5 text-sm font-semibold text-[#030712] shadow-[0_8px_30px_-8px_rgba(255,168,77,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#ffb46a]"
            >
              انضم إلى رحلة الشتاء
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href="/portfolio"
              className="group inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-colors duration-300 hover:border-[#66ebd6]/60 hover:bg-[#66ebd6]/10"
            >
              <Clapperboard className="h-4 w-4 text-[#66ebd6]" />
              من وراء الكواليس
            </a>
          </div>

          {/* شريط معلومات الإيفنت — تنسيق احترافي */}
          <div
            className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-xs text-white/60 animate-fade-up"
            style={{ animationDelay: "0.6s" }}
          >
            <span className="inline-flex items-center gap-1.5 font-medium text-white/80">
              <MapPin className="h-3.5 w-3.5 text-[#ffa84d]" /> كالدويك
            </span>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-[#ffa84d]" /> يناير – مارس
            </span>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Snowflake className="h-3.5 w-3.5 text-[#66ebd6]" /> −٢٠°م
            </span>
            <span className="text-white/20">·</span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#ff66b3]" /> مقاعد محدودة
            </span>
          </div>
        </div>

        {/* ──────────────── صندوق عرض الكاميرا (stage) ───────────────── */}
        <div
          className="animate-fade-in relative w-full max-w-md lg:max-w-[26rem]"
          style={{ animationDelay: "0.4s" }}
        >
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(120%_90%_at_50%_35%,rgba(255,168,77,0.10),transparent_60%)] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)] backdrop-blur-sm lg:aspect-[4/5.1]">
            {/* وهج خلفيّ ناعم داخل الإطار */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(60% 45% at 50% 48%, rgba(255,168,77,0.16), transparent 70%)",
              }}
            />
            {/* الكاميرا ثلاثية الأبعاد تملأ الإطار */}
            <div className="absolute inset-0">
              <Camera3D />
            </div>
            {/* إطار داخلي دقيق لزيادة الاحترافية */}
            <div className="pointer-events-none absolute inset-3 rounded-[1.6rem] border border-white/5" />
            {/* بطاقة تعليق احترافية */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between p-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#030712]/60 px-4 py-2 backdrop-blur-md">
                <Camera className="h-3.5 w-3.5 text-[#ffa84d]" />
                <span className="text-[11px] font-medium tracking-wide text-white/70">
                  الكاميرا · ثلاثية الأبعاد
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-white/35">
                Kaldvik · BTS
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
