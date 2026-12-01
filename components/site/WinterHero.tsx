"use client";

import {
  Clapperboard,
  ArrowRight,
  MapPin,
  CalendarDays,
  Snowflake,
  Sparkles,
} from "lucide-react";

import { WinterShader } from "./WinterShader";

/**
 * Hero احترافي عالٍ لرحلة التصوير الفوتوغرافي في ليل شتاء "كالدفيك".
 * - يُعبّر عن **الإيفنت** (الرحلة/الحدث): ملصق الحدث، العنوان، سطر داعم،
 *   وشريط معلومات (المكان، التواريخ، الحرارة، المقاعد).
 * - يُعبّر عن **BTS** (ما وراء الكواليس): شارة BTS، زر "Behind the scenes"،
 *   والسطر الداعم الذي يربط الحدث بالخلف.
 * خلفية shader WebGL (إسقاط CSS عند غياب WebGL، وإطار واحد عند تقليل الحركة).
 */
export function WinterHero() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#030712]">
      {/* خلفية shader (WebGL أو إسقاط CSS) */}
      <WinterShader />

      {/* ستار تعتيم احترافي لضمان وضوح النص فوق shader */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 72% 58% at 50% 46%, rgba(3,7,18,0.74), rgba(3,7,18,0.16) 60%, transparent 82%)",
        }}
      />
      {/* تدرج سفلي لدعم وضوح شريط المعلومات */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#030712]/85 to-transparent" />

      {/* المحتوى المركّز — ترتيب متدرّج احترافي */}
      <div className="relative z-10 flex w-full flex-col items-center gap-7 px-4 py-24 text-center sm:gap-8 sm:px-8">
        {/* ملصق الإيفنت */}
        <div
          className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 backdrop-blur-md animate-fade-in"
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
          className="inline-flex items-center gap-2 rounded-full border border-[#66ebd6]/30 bg-[#66ebd6]/5 px-4 py-1.5 backdrop-blur-md animate-fade-in"
          style={{ animationDelay: "0.15s" }}
        >
          <Clapperboard className="h-3.5 w-3.5 text-[#66ebd6]" />
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#66ebd6]">
            BTS
          </span>
          <span className="text-xs text-white/55">Behind the scenes</span>
        </div>

        {/* العنوان — سطر واحد حتى 90px */}
        <h1
          className="font-display w-full animate-fade-up font-semibold leading-[1.05] tracking-[-0.02em] text-white"
          style={{
            fontSize: "clamp(0.95rem, 4.2vw, 5.625rem)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textWrap: "nowrap",
            animationDelay: "0.25s",
          }}
        >
          Where the{" "}
          <span className="bg-gradient-to-r from-white via-[#ffa84d] to-[#ff66b3] bg-clip-text text-transparent">
            light pillars
          </span>{" "}
          rise at minus twenty
        </h1>

        {/* سطر داعم يربط الإيفنت بـ BTS */}
        <p
          className="max-w-2xl animate-fade-up text-base leading-relaxed text-white/72 sm:text-lg"
          style={{ animationDelay: "0.4s" }}
        >
          A limited winter expedition into Kaldvik&apos;s frozen night — join the
          trip, or step behind the scenes to see how the light pillars are
          captured.
        </p>

        {/* الزرين: انضمام الإيفنت + دخول BTS */}
        <div
          className="flex flex-wrap items-center justify-center gap-4 pt-1 animate-fade-up"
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
          className="mt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/55 animate-fade-up"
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
