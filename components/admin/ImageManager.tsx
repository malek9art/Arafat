"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { actionErrorMessage, compressImageForUpload } from "@/lib/client-image";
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
  ChevronLeft,
  ChevronRight,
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

  const [progress, setProgress] = React.useState<{ done: number; total: number } | null>(null);

  // رفع الصور واحدة تلو الأخرى بعد ضغطها في المتصفح (تجنّب حدود حجم الطلب)
  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files).filter((f) => f.type.startsWith("image/")).slice(0, 30);
    if (list.length === 0) {
      setError("اختر ملفات صور فقط (JPG أو PNG أو WEBP).");
      return;
    }
    setUploading(true);
    setError("");
    setProgress({ done: 0, total: list.length });
    const failed: string[] = [];
    let lastError = "";
    for (let i = 0; i < list.length; i++) {
      try {
        const file = await compressImageForUpload(list[i]);
        const fd = new FormData();
        fd.append("files", file);
        const res = await uploadProjectImages(projectId, fd);
        if (!res.ok) {
          failed.push(list[i].name);
          lastError = res.error;
        }
      } catch (err) {
        failed.push(list[i].name);
        console.error(actionErrorMessage(err, "upload failed"));
      }
      setProgress({ done: i + 1, total: list.length });
    }
    if (failed.length) {
      setError(
        failed.length === list.length
          ? lastError || "تعذّر رفع الصور. تأكد من الاتصال وأن الملفات صور صالحة ثم حاول مجددًا."
          : `تم رفع ${list.length - failed.length} من ${list.length}. تعذّر رفع: ${failed.join("، ")}`
      );
    }
    setUploading(false);
    setProgress(null);
    router.refresh();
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
    moveImage(from, target);
  };

  // إعادة الترتيب (سحب على الحاسوب، أو أزرار الأسهم على الجوال)
  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setItems(next);
    reorderImages(projectId, next.map((i) => i.id))
      .then(() => router.refresh())
      .catch((err) => setError(actionErrorMessage(err, "تعذّر حفظ الترتيب.")));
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
      setError(actionErrorMessage(err, "فشل الحذف"));
    }
  };

  const makeCover = async (img: ProjectImage) => {
    try {
      await setCoverImage(projectId, img.id);
      setCoverId(img.id);
      setCoverPath(img.storage_path);
    } catch (err) {
      setError(actionErrorMessage(err, "فشل تحديد الغلاف"));
    }
  };

  const saveMeta = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const id = fd.get("id") as string;
    try {
      const res = await updateImageMeta(id, fd);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setEditingId(null);
      router.refresh();
    } catch (err) {
      setError(actionErrorMessage(err, "فشل التحديث"));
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
            : "border-fg/20 hover:border-accent/40 hover:bg-fg/[0.02]"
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
            <Loader2 className="h-8 w-8 animate-spin text-accent" aria-hidden />
            <p className="text-sm text-fg/70" role="status">
              {progress
                ? `جارٍ رفع الصور… ${progress.done} من ${progress.total}`
                : "جارٍ رفع وتحسين الصور…"}
            </p>
            {progress && (
              <div className="h-1.5 w-56 overflow-hidden rounded-full bg-fg/10" aria-hidden>
                <div
                  className="h-full rounded-full bg-accent transition-all duration-300"
                  style={{ width: `${Math.round((progress.done / progress.total) * 100)}%` }}
                />
              </div>
            )}
          </>
        ) : (
          <>
            <span className="flex h-14 w-14 items-center justify-center rounded-full border border-accent/30 text-accent">
              <Upload className="h-6 w-6" />
            </span>
            <div>
              <p className="font-medium">اسحب الصور هنا أو انقر للاختيار</p>
              <p className="mt-1 text-xs text-fg/45">
                رفع متعدد (حتى 30 صورة في المرة). تُصغَّر الصور وتُحسَّن تلقائيًا دون قصّ، وأول صورة تصبح الغلاف إن لم يوجد.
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
            <p className="text-xs text-fg/50">
              تُستخدم في بطاقة المشروع والمعاينة.
            </p>
          </div>
        </div>
      )}

      {/* شبكة الصور */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-fg/15 p-12 text-center">
          <ImageIcon className="mx-auto mb-3 h-8 w-8 text-fg/30" />
          <p className="text-sm text-fg/50">لا توجد صور في هذا المشروع بعد</p>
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
                "group relative overflow-hidden rounded-xl border bg-fg/5 transition",
                dragIndex === index
                  ? "border-accent opacity-50"
                  : "border-fg/12 hover:border-fg/25"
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
                <span className="hidden h-7 w-7 items-center justify-center rounded-lg bg-ink-950/70 text-white/80 backdrop-blur-sm [@media(hover:hover)]:flex" title="اسحب لإعادة الترتيب">
                  <GripVertical className="h-3.5 w-3.5" />
                </span>
                {coverId === img.id && (
                  <span className="flex h-7 items-center gap-1 rounded-lg bg-accent px-2 text-2xs font-medium text-ink-950">
                    <Crown className="h-3.5 w-3.5" />
                    غلاف
                  </span>
                )}
              </div>

              {/* الإجراءات: ظاهرة دائمًا على الشاشات اللمسية، وعند التمرير على الحاسوب */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-ink-950/85 p-1.5 transition-all duration-300 [@media(hover:hover)]:translate-y-full [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100">
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => moveImage(index, index - 1)}
                    disabled={index === 0}
                    aria-label="نقل الصورة للأمام"
                    title="للأمام"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/15 disabled:opacity-30"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveImage(index, index + 1)}
                    disabled={index === items.length - 1}
                    aria-label="نقل الصورة للخلف"
                    title="للخلف"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/15 disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setEditingId(img.id)}
                    aria-label="تعديل بيانات الصورة"
                    title="تعديل"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition hover:bg-white/15"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmDelete(img)}
                    aria-label="حذف الصورة"
                    title="حذف"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition hover:bg-red-500/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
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
                  "اجعلها الغلاف"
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
        className="w-full max-w-lg rounded-2xl border border-fg/10 bg-bg p-6 shadow-2xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-medium">تعديل بيانات الصورة</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="flex h-8 w-8 items-center justify-center rounded-full text-fg/50 transition hover:bg-fg/5"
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
          <p className="text-xs text-fg/45">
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
          <Button type="submit" variant="solid" size="sm">
            حفظ
          </Button>
        </div>
      </form>
    </div>
  );
}
