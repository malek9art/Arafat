"use client";

import {
  Clapperboard,
  ArrowRight,
  MapPin,
  CalendarDays,
  Snowflake,
  Sparkles,
} from "lucide-react";

/**
 * هيرو تحريري احترافي وعصري — تصميم واجهة احترافية.
 *
 * تصميم الواجهة (مهارات تصميم الواجهات):
 * - خلفية CSS احترافية متعددة الطبقات (تدرجات + وهج) تمنح عمقًا بصريًا
 *   دون اعتماد على WebGL shader.
 * - hierarchy بصري واضح: شارة علوية → شريط (الإيفنت + BTS) → عنوان بارز
 *   → سطر داعم → زران → شريط معلومات.
 * - ألوان متوازنة (كهرمريّ دافئ / تيل / أرجواني) مع توازن بين المحتوى والمساحات.
 * - لغة عربية بالكامل، RTL سليم، ومتوافق مع تقليل الحركة.
 *
 * تم إزالة (حسب الطلب):
 * - الكاميرا ثلاثية الأبعاد + الموديل GLB + اعتماديات three/R3F.
 * - خلفية shader WebGL + التعتيم السينمائي.
 */
export function WinterHero() {
  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#030712]">
      {/* ────────────────────── خلفية CSS احترافية متعددة الطبقات ────────────────────── */}
      {/* تدرُّج ليل شتوي عميق — قاعدة */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#0a1530_0%,#060d20_45%,#030712_100%)]" />
      {/* وهج كهرمريّ دافئ علوي — يمنح عمقًا بصريًا */}
      <div className="absolute left-1/2 top-[-18%] h-[60vh] w-[120vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,168,77,0.20),transparent_70%)] blur-3xl" />
      {/* وهج تيل سفلي — عمق بصري متناظر */}
      <div className="absolute bottom-[-22%] right-[-10%] h-[55vh] w-[80vw] rounded-full bg-[radial-gradient(closest-side,rgba(102,235,214,0.14),transparent_70%)] blur-3xl" />
      {/* وهج أرجواني جانبي — تنوّع لوني متوازن */}
      <div className="absolute bottom-[10%] left-[-12%] h-[45vh] w-[60vw] rounded-full bg-[radial-gradient(closest-side,rgba(255,102,179,0.12),transparent_70%)] blur-3xl" />
      {/* شبكة خلفية دقيقة — إضافة texture احترافية خفيف */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      {/* ستار تعتيم سفلي — وضوح المحتوى */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#030712]/95 via-[#030712]/40 to-transparent" />
      {/* حاجز جانبي خفيف لوضوح الأطراف */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-[#030712]/60 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-40 bg-gradient-to-l from-[#030712]/60 to-transparent" />

      {/* ────────────────────── المحتوى — تركيب متمركز متوازن ────────────────────── */}
      <div className="relative z-10 mx-auto flex h-full max-w-4xl flex-col items-center px-5 py-24 text-center sm:px-8 lg:h-[100svh] lg:justify-center lg:py-0">
        {/* ────────────────────── الشريط العلوي (الإيفنت + BTS) ────────────────────── */}
        <div className="flex w-full max-w-2xl items-center justify-between gap-3">
          {/* ملصق الإيفنت */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 backdrop-blur-md">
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
        <h1 className="font-display mt-8 max-w-3xl text-[2.15rem] font-bold leading-[1.16] tracking-[-0.01em] text-white sm:text-[3rem] lg:text-[3.6rem]">
          حيث تعلو{" "}
          <span className="bg-gradient-to-l from-white via-[#ffa84d] to-[#ff66b3] bg-clip-text text-transparent">
            أعمدة الضوء
          </span>{" "}
          فوق الصقيع
        </h1>

        {/* السطر الداعم — متمركز */}
        <p className="mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
          رحلة شتوية محدودة إلى ليل كالدويك المتجمد — انضم إلى الرحلة،
          أو انتقل إلى ما وراء الكواليس لترى كيف تُلتقط أعمدة الضوء.
        </p>

        {/* ────────────────────── الزرين — متمركزان ────────────────────── */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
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
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-white/60">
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
