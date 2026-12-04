"use client";

import * as React from "react";

import { Lightbox, toLightboxImages, type LightboxImage } from "./Lightbox";
import { cardImageUrl, imageSrcSet, aspectRatio } from "@/lib/images";
import { cn } from "@/lib/utils";
import type { ProjectImage } from "@/lib/types";

export function MasonryGallery({
  images,
  emptyTitle = "لا توجد صور حاليًا",
  emptyDescription,
}: {
  images: ProjectImage[];
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [lightboxIndex, setLightboxIndex] = React.useState<number | null>(null);

  if (images.length === 0) {
    return (
      <div className="masonry">
        <div className="rounded-2xl border border-dashed border-fg/18 px-6 py-20 text-center">
          <p className="font-display text-xl font-semibold tracking-tight">
            {emptyTitle}
          </p>
          {emptyDescription && (
            <p className="mt-3 text-sm leading-relaxed text-fg/65">
              {emptyDescription}
            </p>
          )}
        </div>
      </div>
    );
  }

  const lightboxImages: LightboxImage[] = toLightboxImages(images);

  return (
    <>
      <div className="masonry">
        {images.map((img, i) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setLightboxIndex(i)}
            className="group relative block w-full overflow-hidden rounded-xl bg-fg/[0.03] text-left transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.45)]"
            aria-label={`عرض ${img.title || "الصورة"}`}
          >
            <img
              src={cardImageUrl(img.storage_path, 900)}
              srcSet={imageSrcSet(img.storage_path)}
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              alt={img.alt_text || img.title || ""}
              width={img.width ?? undefined}
              height={img.height ?? undefined}
              loading="lazy"
              decoding="async"
              style={{ aspectRatio: aspectRatio(img.width, img.height) }}
              className={cn(
                "w-full object-cover transition duration-[800ms] ease-out group-hover:scale-[1.035]",
                "bg-fg/[0.06]"
              )}
            />
            {/* طبقة تعتيم دقيقة تظهر عند المرور */}
            <div className="absolute inset-0 bg-ink-950/0 transition-colors duration-500 group-hover:bg-ink-950/25" />
            <div className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between gap-3 p-5 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
              {(img.title || img.description) && (
                <p className="text-sm font-medium text-white">
                  {img.title || "صورة"}
                </p>
              )}
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/20 text-white/80 backdrop-blur-sm transition group-hover:border-accent group-hover:bg-accent group-hover:text-on-accent">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  <line x1="11" y1="8" x2="11" y2="14" />
                  <line x1="8" y1="11" x2="14" y2="11" />
                </svg>
              </span>
            </div>
          </button>
        ))}
      </div>

      <Lightbox
        images={lightboxImages}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </>
  );
}
