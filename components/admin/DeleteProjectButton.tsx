"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";

import { deleteProject } from "@/lib/actions/projects";

export function DeleteProjectButton({
  projectId,
  title,
}: {
  projectId: string;
  title: string;
}) {
  const [pending, setPending] = React.useState(false);

  const handleDelete = async () => {
    if (
      !window.confirm(
        `هل أنت متأكد من حذف المشروع «${title}»؟ سيتم أيضًا حذف جميع صوره، ولا يمكن التراجع عن هذا الإجراء.`
      )
    ) {
      return;
    }
    setPending(true);
    try {
      await deleteProject(projectId);
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "حدث خطأ أثناء الحذف"
      );
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={pending}
      aria-label="حذف المشروع"
      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--fg)]/55 transition hover:bg-red-500/10 hover:text-red-600 disabled:opacity-40"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
