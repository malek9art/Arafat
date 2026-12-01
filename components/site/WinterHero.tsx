"use client";

import { WinterShader } from "./WinterShader";

/**
 * Hero لرحلة التصوير الفوتوغرافي في ليل شتاء "كالدفيك".
 * خلفية shader WebGL (مع إسقاط CSS عند غياب WebGL وإطار واحد عند تقليل الحركة)،
 * فوقها النص المحدد: ملصق، عنوان بخط واحد 90px، زرين.
 * العنوان يمتد على عرض الشاشة ليبقى في سطر واحد عبر جميع الأحجام.
 */
export function WinterHero() {
  return (
    <section className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#030712]">
      {/* خلفية shader (WebGL أو إسقاط CSS) */}
      <WinterShader />

      {/* ستار تعتيم إضافي لضمان وضوح النص فوق shader */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 72% 58% at 50% 48%, rgba(3,7,18,0.62), rgba(3,7,18,0.12) 62%, transparent 82%)",
        }}
      />

      {/* النص المركّز فوق الخلفية (عرض كامل لضمان سطر واحد للعنوان) */}
      <div className="relative z-10 flex w-full flex-col items-center gap-9 px-4 py-24 text-center sm:px-8">
        {/* ملصق: نقطة كهرمريّة + نص */}
        <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 backdrop-blur-md animate-fade-in">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#ffa84d] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#ffa84d] shadow-[0_0_10px_#ffa84d]" />
          </span>
          <span className="text-sm font-medium tracking-wide text-white/85">
            Kaldvik Night Photography, January to March
          </span>
        </div>

        {/* عنوان بخط واحد، حتى 90px، "light pillars" بتدرج أبيض→كهرميّ→وردي */}
        <h1
          className="font-display w-full font-semibold leading-[1.05] tracking-[-0.02em] text-white"
          style={{
            fontSize: "clamp(0.95rem, 4.2vw, 5.625rem)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textWrap: "nowrap",
          }}
        >
          Where the{" "}
          <span className="bg-gradient-to-r from-white via-[#ffa84d] to-[#ff66b3] bg-clip-text text-transparent">
            light pillars
          </span>{" "}
          rise at minus twenty
        </h1>

        {/* الزرين */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
          <a
            href="/contact"
            className="rounded-full bg-white px-9 py-3.5 text-sm font-medium text-[#030712] transition-transform duration-300 hover:scale-[1.03] hover:bg-white/90"
          >
            Join a winter trip
          </a>
          <a
            href="/about"
            className="rounded-full border border-white/30 px-9 py-3.5 text-sm font-medium text-white backdrop-blur-md transition-colors duration-300 hover:border-white/70 hover:bg-white/5"
          >
            What to pack
          </a>
        </div>
      </div>
    </section>
  );
}
