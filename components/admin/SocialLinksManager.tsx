"use client";

import * as React from "react";
import { Plus, Trash2, Pencil, X, Check } from "lucide-react";

import { Button, Input, Label } from "@/components/ui/primitives";
import {
  createSocialLink,
  updateSocialLink,
  deleteSocialLink,
} from "@/lib/actions/content";
import type { SocialLink } from "@/lib/types";

export function SocialLinksManager({ links }: { links: SocialLink[] }) {
  const [error, setError] = React.useState("");
  const [editingId, setEditingId] = React.useState<string | null>(null);

  const refresh = () => setTimeout(() => window.location.reload(), 300);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    try {
      await createSocialLink(new FormData(e.currentTarget));
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
    }
  };

  const handleUpdate = async (
    id: string,
    formData: FormData
  ) => {
    setError("");
    try {
      await updateSocialLink(id, formData);
      setEditingId(null);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
    }
  };

  const handleDelete = async (link: SocialLink) => {
    if (!window.confirm(`حذف رابط «${link.platform}»؟`)) return;
    setError("");
    try {
      await deleteSocialLink(link.id);
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[var(--fg)]/10 bg-[var(--bg)]/40 p-5"
      >
        <h4 className="mb-4 text-sm font-medium tracking-wide">رابط جديد</h4>
        <div className="grid gap-4 sm:grid-cols-[1fr_1.6fr]">
          <div>
            <Label htmlFor="sl-platform">المنصة</Label>
            <Input
              id="sl-platform"
              name="platform"
              required
              placeholder="Instagram / Facebook / X / Behance"
            />
          </div>
          <div>
            <Label htmlFor="sl-url">الرابط</Label>
            <Input
              id="sl-url"
              name="url"
              type="url"
              required
              placeholder="https://..."
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" variant="outline" size="sm">
              <Plus className="h-4 w-4" />
              إضافة الرابط
            </Button>
          </div>
        </div>
      </form>

      {links.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--fg)]/15 p-8 text-center text-sm text-[var(--fg)]/45">
          لا توجد روابط تواصل اجتماعي بعد.
        </p>
      ) : (
        <ul className="space-y-3">
          {links.map((link) => (
            <li
              key={link.id}
              className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--fg)]/10 bg-[var(--bg)]/40 p-5"
            >
              {editingId === link.id ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUpdate(link.id, new FormData(e.currentTarget));
                  }}
                  className="flex w-full flex-col gap-3 sm:flex-row sm:items-end"
                >
                  <div className="flex-1">
                    <Label>المنصة</Label>
                    <Input
                      name="platform"
                      defaultValue={link.platform}
                      required
                    />
                  </div>
                  <div className="flex-[1.6]">
                    <Label>الرابط</Label>
                    <Input name="url" type="url" defaultValue={link.url} required />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--fg)]/15 text-[var(--fg)]/60"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <Button type="submit" variant="primary" size="sm">
                      <Check className="h-4 w-4" />
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="min-w-0">
                    <p className="font-medium">{link.platform}</p>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block truncate text-xs text-[var(--fg)]/45"
                    >
                      {link.url}
                    </a>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(link.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--fg)]/55 transition hover:bg-[var(--fg)]/5 hover:text-accent"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(link)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--fg)]/55 transition hover:bg-red-500/10 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
