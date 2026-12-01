"use client";

import * as React from "react";

import { Lightbox, toLightboxImages, type LightboxImage } from "./Lightbox";
import { cardImageUrl, aspectRatio } from "@/lib/images";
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
        <div className="rounded-2xl border border-dashed border-[var(--fg)]/20 px-6 py-16 text-center">
          <p className="text-lg font-medium">{emptyTitle}</p>
          {emptyDescription && (
            <p className="mt-2 text-sm text-[var(--fg)]/55">{emptyDescription}</p>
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
            className="group relative block w-full overflow-hidden rounded-xl border border-[var(--fg)]/10 bg-[var(--fg)]/5 text-left transition duration-500 hover:border-[var(--fg)]/25"
            aria-label={`عرض ${img.title || "الصورة"}`}
          >
            <img
              src={cardImageUrl(img.storage_path, 800)}
              alt={img.alt_text || img.title || ""}
              width={img.width ?? undefined}
              height={img.height ?? undefined}
              loading="lazy"
              decoding="async"
              style={{ aspectRatio: aspectRatio(img.width, img.height) }}
              className={cn(
                "w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]",
                "bg-[var(--fg)]/10"
              )}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-ink-950/10 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-90" />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4">
              <p className="truncate text-sm font-medium text-white/90">
                {img.title || "صورة"}
              </p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white/80 backdrop-blur-sm transition group-hover:bg-accent group-hover:text-ink-950">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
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
