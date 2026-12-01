"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";

import { deleteImage } from "@/lib/actions/projects";

export function DeleteImageButton({
  imageId,
  storagePath,
  title,
}: {
  imageId: string;
  storagePath: string;
  title: string;
}) {
  const [pending, setPending] = React.useState(false);

  const handleDelete = async () => {
    if (!window.confirm(`هل تحذف الصورة «${title}»؟ لا يمكن التراجع.`)) return;
    setPending(true);
    try {
      await deleteImage(imageId, storagePath);
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "حدث خطأ أثناء الحذف");
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={pending}
      aria-label="حذف الصورة"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--fg)]/55 transition hover:bg-red-500/10 hover:text-red-600 disabled:opacity-40"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
