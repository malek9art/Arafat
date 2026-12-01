"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowDown, Camera } from "lucide-react";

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
    }, 5000);
    return () => clearInterval(timer);
  }, [hasImages, heroImages.length]);

  return (
    <section className="relative flex min-h-[78vh] items-center overflow-hidden bg-ink-950">
      {hasImages && (
        <div className="absolute inset-0">
          {heroImages.map((path, i) => (
            <img
              key={path}
              src={cardImageUrl(path, 1800)}
              alt=""
              aria-hidden
              loading={i === 0 ? "eager" : "lazy"}
              decoding={i === 0 ? "async" : "async"}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
                i === active ? "opacity-100" : "opacity-0"
              } ${i === 0 ? "animate-slow-zoom" : ""}`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/45 to-ink-950/30" />
        </div>
      )}

      <div className="container-luxe relative z-10 py-20">
        <div className="max-w-3xl animate-fade-up">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-accent/50 text-accent">
              <Camera className="h-4 w-4" />
            </span>
            <span className="text-2xs uppercase tracking-[0.35em] text-white/60">
              مصور فوتوغرافي
            </span>
          </div>

          <h1 className="text-4xl font-semibold leading-[1.15] tracking-wide text-white sm:text-5xl md:text-6xl">
            {title}
          </h1>

          {tagline && (
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
              {tagline}
            </p>
          )}

          {subtitle && (
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/55">
              {subtitle}
            </p>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/portfolio">
              <Button size="lg" variant="gold">
                استعراض الأعمال
              </Button>
            </Link>
            <Link href="/contact">
              <Button
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:border-white/70"
              >
                حجز جلسة تصوير
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <a
        href="#latest"
        aria-label="التمرير لأسفل"
        className="absolute bottom-8 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/50 transition hover:text-white sm:flex"
      >
        <span className="text-2xs uppercase tracking-[0.3em]">تمرير</span>
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </a>

      {hasImages && (
        <div className="absolute bottom-8 right-8 z-10 hidden gap-2 sm:flex">
          {heroImages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`الصورة ${i + 1}`}
              onClick={() => setActive(i)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === active ? "w-8 bg-accent" : "w-1.5 bg-white/40"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
