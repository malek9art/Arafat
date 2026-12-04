"use client";

import * as React from "react";
import { X, ChevronRight, ChevronLeft, Share2, Copy, Check } from "lucide-react";

import { fullImageUrl } from "@/lib/images";
import { useI18n } from "./i18n";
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
  const { t, dir } = useI18n();
  const rtl = dir === "rtl";
  const [shareState, setShareState] = React.useState<"idle" | "copied">("idle");
  const touchX = React.useRef<number | null>(null);
  const dialogRef = React.useRef<HTMLDivElement | null>(null);
  const closeRef = React.useRef<HTMLButtonElement | null>(null);
  const returnFocus = React.useRef<HTMLElement | null>(null);
  const isOpen = index !== null;

  const current = index !== null ? images[index] : null;

  // إدارة التركيز: حفظ العنصر السابق، التركيز على زر الإغلاق، ثم الإرجاع عند الإغلاق
  React.useEffect(() => {
    if (!isOpen) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      returnFocus.current?.focus?.();
    };
  }, [isOpen]);

  // لوحة المفاتيح: Esc للإغلاق، الأسهم حسب اتجاه القراءة، وحبس Tab داخل النافذة
  React.useEffect(() => {
    if (index === null) return;
    const next = () => index < images.length - 1 && onNavigate(index + 1);
    const prev = () => index > 0 && onNavigate(index - 1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") (rtl ? next : prev)();
      else if (e.key === "ArrowRight") (rtl ? prev : next)();
      else if (e.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])"
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, images.length, onClose, onNavigate, rtl]);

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

  // تمرير باللمس (Swipe) للتنقّل بين الصور
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null || index === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? 0) - touchX.current;
    if (Math.abs(dx) > 50) {
      // في RTL يكون السحب نحو اليمين = التالي
      const forward = rtl ? dx > 0 : dx < 0;
      if (forward && index < images.length - 1) onNavigate(index + 1);
      else if (!forward && index > 0) onNavigate(index - 1);
    }
    touchX.current = null;
  };

  if (index === null || !current) return null;

  return (
    <div
      ref={dialogRef}
      className="dark fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/95 backdrop-blur-md animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={current.title || current.alt || t("lb.dialog")}
      onClick={onClose}
    >
      <p className="sr-only" aria-live="polite">
        {index + 1} / {images.length}
      </p>
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label={t("lb.close")}
        className="absolute end-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white"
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
          aria-label={t("lb.prev")}
          className="absolute start-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white sm:start-6"
        >
          {rtl ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      )}
      {index < images.length - 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(index + 1);
          }}
          aria-label={t("lb.next")}
          className="absolute end-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10 hover:text-white sm:end-6"
        >
          {rtl ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
        </button>
      )}

      <figure
        className="flex max-h-[90vh] max-w-[92vw] flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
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
              <p className="mt-1 text-sm leading-relaxed text-white/65">
                {current.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={share}
            aria-label={t("lb.share")}
            className="mt-1 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            {shareState === "copied" ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Share2 className="h-3.5 w-3.5" />
            )}
            {shareState === "copied" ? t("lb.copied") : t("lb.share")}
          </button>
        </figcaption>
        <p aria-hidden className="text-xs text-white/65">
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
