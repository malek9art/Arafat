"use client";

import * as React from "react";
import { X, ChevronRight, ChevronLeft, Share2, Copy, Check } from "lucide-react";

import { fullImageUrl } from "@/lib/images";
import type { ProjectImage } from "@/lib/types";

export interface LightboxImage {
  id: string;
  storage_path: string;
  title?: string | null;
  description?: string | null;
  alt?: string | null;
}

export function Lightbox({
  images,
  index,
  onClose,
  onNavigate,
}: {
  images: LightboxImage[];
  index: number | null;
  onClose: () => void;
  onNavigate: (index: number) => void;
}) {
  const [shareState, setShareState] = React.useState<"idle" | "copied">("idle");

  const current = index !== null ? images[index] : null;

  React.useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && index < images.length - 1) onNavigate(index + 1);
      if (e.key === "ArrowLeft" && index > 0) onNavigate(index - 1);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, images.length, onClose, onNavigate]);

  const share = async () => {
    if (!current) return;
    const shareData = {
      title: current.title || "صورة من أعمال المصور",
      text: current.description || current.title || undefined,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      /* يُلغى المستخدم */
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareState("copied");
      setTimeout(() => setShareState("idle"), 2000);
    } catch {
      /* */
    }
  };

  if (index === null || !current) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/95 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="عرض الصورة"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="إغلاق"
        className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-5 w-5" />
      </button>

      {index > 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(index - 1);
          }}
          aria-label="الصورة السابقة"
          className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white sm:left-6"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}
      {index < images.length - 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(index + 1);
          }}
          aria-label="الصورة التالية"
          className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white sm:right-6"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}

      <figure
        className="flex max-h-[90vh] max-w-[92vw] flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          key={index}
          src={fullImageUrl(current.storage_path)}
          alt={current.alt || current.title || ""}
          className="max-h-[72vh] max-w-[92vw] rounded-lg object-contain shadow-2xl animate-fade-up"
        />
        <figcaption className="flex w-full max-w-2xl items-start justify-between gap-6 px-2 text-center">
          <div className="min-w-0 text-start sm:text-center">
            {current.title && (
              <p className="font-display text-lg font-medium text-white">
                {current.title}
              </p>
            )}
            {current.description && (
              <p className="mt-1 text-sm leading-relaxed text-white/55">
                {current.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={share}
            aria-label="مشاركة الصورة"
            className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            {shareState === "copied" ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            {shareState === "copied" ? "تم النسخ" : "مشاركة"}
          </button>
        </figcaption>
        <p className="text-xs text-white/40">
          {index + 1} / {images.length}
        </p>
      </figure>
    </div>
  );
}

/** تحويل بيانات قاعدة الصور إلى شكل Lightbox */
export function toLightboxImages(images: ProjectImage[]): LightboxImage[] {
  return images.map((img) => ({
    id: img.id,
    storage_path: img.storage_path,
    title: img.title,
    description: img.description,
    alt: img.alt_text,
  }));
}
