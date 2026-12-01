"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Trash2,
  Crown,
  Pencil,
  GripVertical,
  X,
  Check,
  ImageIcon,
  Loader2,
} from "lucide-react";

import { Lightbox, toLightboxImages, type LightboxImage } from "@/components/site/Lightbox";
import { Button, Input, Label, Textarea } from "@/components/ui/primitives";
import { cardImageUrl } from "@/lib/images";
import {
  uploadProjectImages,
  deleteImage,
  reorderImages,
  setCoverImage,
  updateImageMeta,
} from "@/lib/actions/projects";
import { cn } from "@/lib/utils";
import type { ProjectImage } from "@/lib/types";

interface ImageManagerProps {
  projectId: string;
  images: ProjectImage[];
  coverImageId: string | null;
  coverStoragePath: string | null;
}

export function ImageManager({
  projectId,
  images,
  coverImageId,
  coverStoragePath,
}: ImageManagerProps) {
  const router = useRouter();
  const [items, setItems] = React.useState<ProjectImage[]>(images);
  const [coverId, setCoverId] = React.useState<string | null>(coverImageId);
  const [coverPath, setCoverPath] = React.useState<string | null>(
    coverStoragePath
  );
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [previewIndex, setPreviewIndex] = React.useState<number | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    setItems(images);
    setCoverId(coverImageId);
    setCoverPath(coverStoragePath);
  }, [images, coverImageId, coverStoragePath]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      for (const file of Array.from(files)) fd.append("files", file);
      const result = await uploadProjectImages(projectId, fd);
      router.refresh();
      return result;
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل رفع الصور");
    } finally {
      setUploading(false);
    }
  };

  const onDrop = async (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragIndex(null);
    if (e.dataTransfer.files?.length) {
      await handleFiles(e.dataTransfer.files);
    }
  };

  const onDragStart = (index: number) => setDragIndex(index);
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };
  const onDropReorder = (e: React.DragEvent, target: number) => {
    e.preventDefault();
    const from = dragIndex;
    setDragIndex(null);
    if (from === null || from === target) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(target, 0, moved);
    setItems(next);
    void reorderImages(projectId, next.map((i) => i.id));
    router.refresh();
  };

  const confirmDelete = async (img: ProjectImage) => {
    if (
      !window.confirm(
        `هل تحذف الصورة «${img.title || img.original_name || "بدون عنوان"}»؟ لا يمكن التراجع.`
      )
    )
      return;
    try {
      await deleteImage(img.id, img.storage_path);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل الحذف");
    }
  };

  const makeCover = async (img: ProjectImage) => {
    try {
      await setCoverImage(projectId, img.id);
      setCoverId(img.id);
      setCoverPath(img.storage_path);
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل تحديد الغلاف");
    }
  };

  const saveMeta = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = fd.get("id") as string;
    try {
      await updateImageMeta(id, fd);
      setEditingId(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل التحديث");
    }
  };

  const lightboxImages: LightboxImage[] = toLightboxImages(items);

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* منطقة الرفع */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
        }}
        onDrop={onDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-10 text-center transition",
          uploading
            ? "border-accent/40 bg-accent/5"
            : "border-[var(--fg)]/20 hover:border-accent/40 hover:bg-[var(--fg)]/[0.02]"
        )}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {uploading ? (
          <>
            <Loader2 className="h-8 w-8 animate-spin text-accent" />
            <p className="text-sm text-[var(--fg)]/70">جارٍ رفع وتحسين الصور...</p>
          </>
        ) : (
          <>
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/30 text-accent">
              <Upload className="h-6 w-6" />
            </span>
            <div>
              <p className="font-medium">اسحب الصور هنا أو انقر للاختيار</p>
              <p className="mt-1 text-xs text-[var(--fg)]/45">
                رفع متعدد، بحجم أقصى 12 ميجابايت للصورة. يتم تحسين الصور تلقائيًا.
              </p>
            </div>
          </>
        )}
      </label>

      {/* المعاينة الحالية للغلاف */}
      {coverPath && (
        <div className="flex items-center gap-4 rounded-2xl border border-accent/25 bg-accent/5 p-4">
          <img
            src={cardImageUrl(coverPath, 200)}
            alt="صورة الغلاف الحالية"
            className="h-16 w-16 rounded-lg object-cover"
          />
          <div>
            <p className="text-sm font-medium">صورة الغلاف الحالية</p>
            <p className="text-xs text-[var(--fg)]/50">
              تُستخدم في بطاقة المشروع والمعاينة.
            </p>
          </div>
        </div>
      )}

      {/* شبكة الصور */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--fg)]/15 p-12 text-center">
          <ImageIcon className="mx-auto mb-3 h-8 w-8 text-[var(--fg)]/30" />
          <p className="text-sm text-[var(--fg)]/50">لا توجد صور في هذا المشروع بعد</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((img, index) => (
            <div
              key={img.id}
              draggable
              onDragStart={() => onDragStart(index)}
              onDragOver={onDragOver}
              onDrop={(e) => onDropReorder(e, index)}
              className={cn(
                "group relative overflow-hidden rounded-xl border bg-[var(--fg)]/5 transition",
                dragIndex === index
                  ? "border-accent opacity-50"
                  : "border-[var(--fg)]/12 hover:border-[var(--fg)]/25"
              )}
            >
              <button
                type="button"
                onClick={() => setPreviewIndex(index)}
                className="block w-full"
              >
                <img
                  src={cardImageUrl(img.storage_path, 500)}
                  alt={img.alt_text || img.title || ""}
                  loading="lazy"
                  decoding="async"
                  className="aspect-square w-full object-cover"
                />
              </button>

              {/* شارات */}
              <div className="absolute left-2 top-2 flex gap-1.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink-950/70 text-white/80 backdrop-blur-sm">
                  <GripVertical className="h-3.5 w-3.5" />
                </span>
                {coverId === img.id && (
                  <span className="flex h-7 items-center gap-1 rounded-lg bg-accent px-2 text-2xs font-medium text-ink-950">
                    <Crown className="h-3.5 w-3.5" />
                    غلاف
                  </span>
                )}
              </div>

              {/* الإجراءات */}
              <div className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between gap-2 bg-ink-950/85 p-2.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => setEditingId(img.id)}
                  aria-label="تعديل بيانات الصورة"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/15"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => confirmDelete(img)}
                  aria-label="حذف الصورة"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition hover:bg-red-500/30"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => makeCover(img)}
                disabled={coverId === img.id}
                className={cn(
                  "absolute right-2 top-2 rounded-lg px-2.5 py-1.5 text-2xs font-medium transition",
                  coverId === img.id
                    ? "bg-accent text-ink-950"
                    : "bg-ink-950/70 text-white/85 backdrop-blur-sm hover:bg-ink-950/90"
                )}
              >
                {coverId === img.id ? (
                  <span className="flex items-center gap-1">
                    <Check className="h-3 w-3" /> الغلاف
                  </span>
                ) : (
                  "غطية"
                )}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* محرر بيانات الصورة */}
      {editingId && (
        <EditImageDialog
          image={items.find((i) => i.id === editingId)!}
          onClose={() => setEditingId(null)}
          onSave={saveMeta}
        />
      )}

      {/* Lightbox المعاينة */}
      <Lightbox
        images={lightboxImages}
        index={previewIndex}
        onClose={() => setPreviewIndex(null)}
        onNavigate={setPreviewIndex}
      />
    </div>
  );
}

function EditImageDialog({
  image,
  onClose,
  onSave,
}: {
  image: ProjectImage;
  onClose: () => void;
  onSave: (e: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-ink-950/70 p-5 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <form
        onSubmit={onSave}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-[var(--fg)]/10 bg-[var(--bg)] p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-medium">تعديل بيانات الصورة</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--fg)]/50 transition hover:bg-[var(--fg)]/5"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-5 flex items-center gap-4">
          <img
            src={cardImageUrl(image.storage_path, 300)}
            alt=""
            className="h-20 w-20 rounded-lg object-cover"
          />
          <p className="text-xs text-[var(--fg)]/45">
            {image.original_name ?? image.storage_path}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="meta-title">العنوان</Label>
            <Input id="meta-title" name="title" defaultValue={image.title ?? ""} />
          </div>
          <div>
            <Label htmlFor="meta-alt">النص البديل (Alt)</Label>
            <Input
              id="meta-alt"
              name="alt_text"
              defaultValue={image.alt_text ?? ""}
              placeholder="وصف قصير للصورة للمحسنات والوصولية"
            />
          </div>
          <div>
            <Label htmlFor="meta-description">الوصف</Label>
            <Textarea
              id="meta-description"
              name="description"
              rows={3}
              defaultValue={image.description ?? ""}
            />
          </div>
          <input type="hidden" name="id" value={image.id} readOnly />
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            إلغاء
          </Button>
          <Button type="submit" variant="primary" size="sm">
            حفظ
          </Button>
        </div>
      </form>
    </div>
  );
}
