"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Pencil, X, Check, Sparkles, Loader2 } from "lucide-react";

import { actionErrorMessage } from "@/lib/client-image";

import { Button, Input, Label } from "@/components/ui/primitives";
import {
  createCategory,
  updateCategory,
  deleteCategory,
  ensureServiceCategories,
} from "@/lib/actions/content";
import { slugify } from "@/lib/utils";
import type { Category } from "@/lib/types";

export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [expandedId, setExpandedId] = React.useState<string | null>(null);
  const [error, setError] = React.useState("");
  const [seeding, setSeeding] = React.useState(false);

  const refresh = () => router.refresh();

  // تصنيفات الخدمات الأربعة التي تعتمد عليها الصفحة الرئيسية
  const SERVICE_SLUGS = ["events", "bts", "celebrations", "conferences"];
  const missingServices = SERVICE_SLUGS.filter((s) => !categories.some((c) => c.slug === s));

  const handleSeed = async () => {
    setSeeding(true);
    setError("");
    try {
      const res = await ensureServiceCategories();
      if (!res.ok) setError(res.error);
      refresh();
    } catch (err) {
      setError(actionErrorMessage(err, "تعذّر إضافة التصنيفات."));
    } finally {
      setSeeding(false);
    }
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const form = e.currentTarget;
    try {
      const res = await createCategory(new FormData(form));
      if (!res.ok) {
        setError(res.error);
        return;
      }
      form.reset();
      refresh();
    } catch (err) {
      setError(actionErrorMessage(err, "تعذّر إتمام العملية. حاول مرة أخرى."));
    }
  };

  const handleUpdate = async (
    id: string,
    formData: FormData,
    slugTouched: boolean,
    slug: string,
    name: string
  ) => {
    setError("");
    const fd = formData;
    if (!slugTouched) fd.set("slug", slugify(name));
    else fd.set("slug", slug);
    try {
      const res = await updateCategory(id, fd);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setExpandedId(null);
      refresh();
    } catch (err) {
      setError(actionErrorMessage(err, "تعذّر إتمام العملية. حاول مرة أخرى."));
    }
  };

  const handleDelete = async (cat: Category) => {
    if (
      !window.confirm(
        `حذف التصنيف «${cat.name}»؟ سيتم فصل المشاريع المرتبطة به فقط (لن تُحذف).`
      )
    )
      return;
    setError("");
    try {
      await deleteCategory(cat.id);
      refresh();
    } catch (err) {
      setError(actionErrorMessage(err, "تعذّر إتمام العملية. حاول مرة أخرى."));
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {missingServices.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-accent/30 bg-accent/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm">
            <p className="font-medium text-fg">تصنيفات الخدمات غير مكتملة</p>
            <p className="mt-1 text-fg/60">
              قسم «مجالات التصوير» في الصفحة الرئيسية يعرض صور المشاريع من التصنيفات:
              الفعاليات، الكواليس، الاحتفالات، المؤتمرات. الناقص:{" "}
              <span dir="ltr">{missingServices.join(", ")}</span>
            </p>
          </div>
          <Button type="button" variant="gold" size="sm" onClick={handleSeed} disabled={seeding} className="shrink-0">
            {seeding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            إضافتها بنقرة
          </Button>
        </div>
      )}

      {/* إضافة تصنيف جديد */}
      <form onSubmit={handleCreate} className="rounded-2xl border border-fg/10 bg-bg/40 p-5">
        <h4 className="mb-4 text-sm font-medium tracking-wide">تصنيف جديد</h4>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="cat-name">الاسم</Label>
            <Input id="cat-name" name="name" required placeholder="مثال: تصوير الأزياء" />
          </div>
          <div>
            <Label htmlFor="cat-slug">الرابط (Slug)</Label>
            <Input
              id="cat-slug"
              name="slug"
              placeholder="يُولّد تلقائيًا"
              onChange={(e) => {
                // اسم slug غير مطلوب، القيمة تُولّد في الخادم إذا فُرغ
              }}
            />
          </div>
          <div className="sm:col-span-2">
            <Label htmlFor="cat-desc">وصف (اختياري)</Label>
            <Input id="cat-desc" name="description" placeholder="وصف مختصر للتصنيف" />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" variant="outline" size="sm">
              <Plus className="h-4 w-4" />
              إضافة التصنيف
            </Button>
          </div>
        </div>
      </form>

      {/* قائمة التصنيفات */}
      {categories.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-fg/15 p-8 text-center text-sm text-fg/45">
          لا توجد تصنيفات بعد.
        </p>
      ) : (
        <ul className="space-y-3">
          {categories.map((cat) => (
            <li
              key={cat.id}
              className="rounded-2xl border border-fg/10 bg-bg/40 p-5"
            >
              {expandedId === cat.id ? (
                <CategoryEditForm
                  category={cat}
                  onCancel={() => setExpandedId(null)}
                  onSave={(fd, touched, slug, name) =>
                    handleUpdate(cat.id, fd, touched, slug, name)
                  }
                />
              ) : (
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-medium">{cat.name}</p>
                    <p className="text-xs text-fg/45">/{cat.slug}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedId(cat.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/55 transition hover:bg-fg/5 hover:text-accent"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/55 transition hover:bg-red-500/10 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function CategoryEditForm({
  category,
  onCancel,
  onSave,
}: {
  category: Category;
  onCancel: () => void;
  onSave: (
    fd: FormData,
    touched: boolean,
    slug: string,
    name: string
  ) => void;
}) {
  const [name, setName] = React.useState(category.name);
  const [slug, setSlug] = React.useState(category.slug);
  const [touched, setTouched] = React.useState(true);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(new FormData(e.currentTarget), touched, slug, name);
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>الاسم</Label>
          <Input
            name="name"
            value={name}
            required
            onChange={(e) => {
              setName(e.target.value);
              if (!touched) setSlug(slugify(e.target.value));
            }}
          />
        </div>
        <div>
          <Label>الرابط (Slug)</Label>
          <Input
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setTouched(true);
            }}
          />
        </div>
      </div>
      <div>
        <Label>الوصف</Label>
        <Input name="description" defaultValue={category.description ?? ""} />
      </div>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 rounded-full border border-fg/15 px-4 py-2 text-sm text-fg/70"
        >
          <X className="h-4 w-4" />
          إلغاء
        </button>
        <Button type="submit" variant="solid" size="sm">
          <Check className="h-4 w-4" />
          حفظ
        </Button>
      </div>
    </form>
  );
}
