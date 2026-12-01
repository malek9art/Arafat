"use client";

import dynamic from "next/dynamic";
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

/**
 * Hero احترافي عالٍ لرحلة التصوير الفوتوغرافي في ليل شتاء "كالدفيك".
 * - يُعبّر عن **الإيفنت**: ملصق الحدث، العنوان، سطر داعم، وشريط معلومات.
 * - يُعبّر عن **BTS**: شارة BTS، زر "Behind the scenes"، والسطر الداعم.
 * - يضم **الكاميرا ثلاثية الأبعاد** كعنصر محوري عصري:
 *   على الكمبيوتر يظهر في الجهة اليمنى عموديًا، وعلى الجوال يظهر كخلفية
 *   عائمة خلف النص. خلفية shader WebGL تظل ظاهرة من جميع الجهات.
 */
export function WinterHero() {
  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden bg-[#030712]">
      {/* خلفية shader (WebGL أو إسقاط CSS) */}
      <WinterShader />

      {/* ستار تعتيم احترافي — مركزي على الجوال، متدرج نحو اليسار على الكمبيوتر */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 62% at 50% 46%, rgba(3,7,18,0.78), rgba(3,7,18,0.28) 58%, transparent 82%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 lg:bg-[linear-gradient(90deg,rgba(3,7,18,0.86)_0%,rgba(3,7,18,0.45)_38%,rgba(3,7,18,0)_62%)]" />
      {/* تدرج سفلي لدعم وضوح شريط المعلومات */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#030712]/90 to-transparent" />

      {/* الكاميرا ثلاثية الأبعاد — خلفية عائمة على الجوال، عمود يميني على الكمبيوتر */}
      <div className="pointer-events-none absolute inset-0 z-0 lg:static lg:z-10 lg:inset-auto lg:right-0 lg:top-0 lg:h-full lg:w-[52%] lg:pointer-events-auto">
        <Camera3D />
      </div>

      {/* المحتوى (الإيفنت + BTS) — مركز على الجوال، أيسر على الكمبيوتر */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center gap-7 px-4 py-28 text-center lg:absolute lg:inset-0 lg:left-0 lg:top-0 lg:mx-0 lg:max-w-none lg:flex lg:items-center lg:justify-start lg:px-14 lg:py-0 lg:text-start">
        {/* ملصق الإيفنت */}
        <div
          className="inline-flex animate-fade-in items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 backdrop-blur-md"
          style={{ animationDelay: "0.05s" }}
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ffa84d] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ffa84d] shadow-[0_0_10px_#ffa84d]" />
          </span>
          <span className="text-sm font-medium tracking-wide text-white/90">
            Kaldvik Night Photography
          </span>
          <span className="text-xs text-white/40">· January to March</span>
        </div>

        {/* شارة BTS — ما وراء الكواليس */}
        <div
          className="inline-flex animate-fade-in items-center gap-2 rounded-full border border-[#66ebd6]/30 bg-[#66ebd6]/5 px-4 py-1.5 backdrop-blur-md"
          style={{ animationDelay: "0.15s" }}
        >
          <Clapperboard className="h-3.5 w-3.5 text-[#66ebd6]" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#66ebd6]">
            BTS
          </span>
          <span className="text-xs text-white/55">Behind the scenes</span>
        </div>

        {/* العنوان — يتدفّق طبيعيًا (سطر واحد على الجوال) */}
        <h1
          className="font-display max-w-2xl animate-fade-up font-semibold leading-[1.06] tracking-[-0.02em] text-white"
          style={{ fontSize: "clamp(2rem, 5vw, 3.25rem)", animationDelay: "0.25s" }}
        >
          Where the{" "}
          <span className="bg-gradient-to-r from-white via-[#ffa84d] to-[#ff66b3] bg-clip-text text-transparent">
            light pillars
          </span>{" "}
          rise at minus twenty
        </h1>

        {/* سطر داعم يربط الإيفنت بـ BTS */}
        <p
          className="max-w-xl animate-fade-up text-base leading-relaxed text-white/72 sm:text-lg"
          style={{ animationDelay: "0.4s" }}
        >
          A limited winter expedition into Kaldvik&apos;s frozen night — join the
          trip, or step behind the scenes to see how the light pillars are
          captured.
        </p>

        {/* الزرين: انضمام الإيفنت + دخول BTS */}
        <div
          className="flex flex-wrap items-center gap-4 pt-1 animate-fade-up"
          style={{ animationDelay: "0.5s" }}
        >
          <a
            href="/contact"
            className="group inline-flex items-center gap-2 rounded-full bg-white px-9 py-3.5 text-sm font-medium text-[#030712] transition-transform duration-300 hover:scale-[1.03] hover:bg-white/90"
          >
            Join a winter trip
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="/portfolio"
            className="group inline-flex items-center gap-2 rounded-full border border-white/30 px-9 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-colors duration-300 hover:border-white/70 hover:bg-white/5"
          >
            <Clapperboard className="h-4 w-4 text-[#66ebd6]" />
            Behind the scenes
          </a>
        </div>

        {/* شريط معلومات الإيفنت — احترافي */}
        <div
          className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/55 animate-fade-up"
          style={{ animationDelay: "0.6s" }}
        >
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#ffa84d]" /> Kaldvik
          </span>
          <span className="text-white/20">·</span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5 text-[#ffa84d]" /> January–March
          </span>
          <span className="text-white/20">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Snowflake className="h-3.5 w-3.5 text-[#66ebd6]" /> −20°C
          </span>
          <span className="text-white/20">·</span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[#ff66b3]" /> Limited spots
          </span>
        </div>
      </div>
    </section>
  );
}
