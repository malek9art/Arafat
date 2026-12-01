"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowDown } from "lucide-react";

import { cardImageUrl } from "@/lib/images";
import { Button } from "@/components/ui/primitives";

export function Hero({
  title,
  subtitle,
  tagline,
  heroImages,
}: {
  title: string;
  subtitle: string;
  tagline?: string | null;
  heroImages: string[];
}) {
  const [active, setActive] = React.useState(0);
  const hasImages = heroImages.length > 0;

  React.useEffect(() => {
    if (!hasImages) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % heroImages.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [hasImages, heroImages.length]);

  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-ink-950">
      {/* خلفية الصورة الكاملة (أو خلفية تحريرية عندما لا توجد صور) */}
      {hasImages ? (
        <div className="absolute inset-0">
          {heroImages.map((path, i) => (
            <img
              key={path}
              src={cardImageUrl(path, 2000)}
              alt=""
              aria-hidden
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1200ms] ease-out ${
                i === active ? "opacity-100" : "opacity-0"
              } ${i === 0 ? "animate-slow-zoom" : ""}`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/55 to-ink-950/35" />
          <div className="absolute inset-0 bg-ink-950/15" />
        </div>
      ) : (
        <div className="absolute inset-0 grain bg-ink-950" />
      )}

      {/* سطر وسيط تحريري في الأعلى */}
      <div className="container-luxe relative z-10 flex items-center justify-between gap-4 pt-28">
        <div className="flex items-center gap-3 text-white/55">
          <span className="h-px w-10 bg-white/30" />
          <span className="text-2xs font-medium uppercase tracking-[0.35em]">
            مصور فوتوغرافي
          </span>
        </div>
        {hasImages && (
          <div className="flex items-center gap-3">
            <span className="text-2xs font-medium uppercase tracking-[0.35em] text-white/45">
              أعمال مختارة
            </span>
            <span className="h-px w-10 bg-white/20" />
          </div>
        )}
      </div>

      {/* كتلة النص التحريرية (أسفل، غير متناظرة) */}
      <div className="container-luxe relative z-10 w-full pb-16 pt-32 sm:pb-20 md:pt-40">
        <div className="max-w-4xl">
          <h1
            className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl lg:text-[5.5rem] animate-fade-up"
            style={{ animationDelay: "0.1s" }}
          >
            {title}
          </h1>

          {tagline && (
            <p
              className="mt-8 max-w-xl text-lg leading-relaxed tracking-normal text-white/80 sm:text-xl animate-fade-up"
              style={{ animationDelay: "0.35s" }}
            >
              {tagline}
            </p>
          )}

          {subtitle && (
            <p
              className="mt-4 max-w-xl text-sm leading-relaxed tracking-normal text-white/55 sm:text-base animate-fade-up"
              style={{ animationDelay: "0.5s" }}
            >
              {subtitle}
            </p>
          )}

          <div
            className="mt-10 flex flex-wrap items-center gap-4 animate-fade-up"
            style={{ animationDelay: "0.65s" }}
          >
            <Link href="/portfolio">
              <Button size="lg" variant="gold">
                استعراض الأعمال
              </Button>
            </Link>
            <Link href="/contact">
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:border-white/70 hover:bg-white/5"
              >
                حجز جلسة تصوير
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* مؤشر التمرير */}
      <a
        href="#latest"
        aria-label="التمرير لأسفل"
        className="absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/45 transition hover:text-white sm:flex"
      >
        <span className="text-2xs uppercase tracking-[0.35em]">تمرير</span>
        <span className="flex h-9 w-5 items-start justify-center rounded-full border border-white/30 p-1">
          <ArrowDown className="h-3 w-3 animate-bounce" />
        </span>
      </a>

      {/* مؤشرات الصور (دوائر أنيقة) */}
      {hasImages && (
        <div className="absolute bottom-7 right-7 z-10 hidden items-center gap-2 sm:flex">
          {heroImages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`الصورة ${i + 1}`}
              onClick={() => setActive(i)}
              className={`rounded-full transition-all duration-300 ${
                i === active ? "h-1 w-9 bg-accent" : "h-1 w-2 bg-white/40"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
