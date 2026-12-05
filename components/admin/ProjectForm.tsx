"use client";

import * as React from "react";
import { actionErrorMessage } from "@/lib/client-image";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";

import { Button, Input, Label, Textarea, Select } from "@/components/ui/primitives";
import { createProject, updateProject } from "@/lib/actions/projects";
import { slugify } from "@/lib/utils";

interface ProjectFormProps {
  project?: {
    id: string;
    title: string;
    slug: string;
    description: string | null;
    category_id: string | null;
    project_date: string | null;
    status: string;
    sort_order: number;
  };
  categories: { id: string; name: string }[];
}

export function ProjectForm({ project, categories }: ProjectFormProps) {
  const router = useRouter();
  const isEdit = Boolean(project);

  const [title, setTitle] = React.useState(project?.title ?? "");
  const [slug, setSlug] = React.useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = React.useState(Boolean(project?.slug));
  const [description, setDescription] = React.useState(project?.description ?? "");
  const [categoryId, setCategoryId] = React.useState(project?.category_id ?? "");
  const [date, setDate] = React.useState(project?.project_date ?? "");
  const [status, setStatus] = React.useState(project?.status ?? "draft");
  const [sortOrder, setSortOrder] = React.useState(String(project?.sort_order ?? 0));
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const onTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const fd = new FormData();
    fd.set("title", title);
    fd.set("slug", slug);
    fd.set("description", description);
    fd.set("category_id", categoryId);
    fd.set("project_date", date);
    fd.set("status", status);
    fd.set("sort_order", sortOrder || "0");

    try {
      const res = isEdit && project ? await updateProject(project.id, fd) : await createProject(fd);
      // عند النجاح يحدث تحويل تلقائي؛ نصل هنا فقط عند وجود خطأ
      if (res && !res.ok) {
        setError(res.error);
        setLoading(false);
      }
    } catch (err) {
      setError(actionErrorMessage(err, "حدث خطأ. جرّب مرة أخرى."));
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="title">عنوان المشروع *</Label>
          <Input
            id="title"
            required
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="مثال: صور الأزياء في جدة"
          />
        </div>

        <div>
          <Label htmlFor="slug">رابط مخصص (Slug)</Label>
          <Input
            id="slug"
            value={slug}
            onChange={(e) => {
              setSlug(e.target.value);
              setSlugTouched(true);
            }}
            placeholder="يُولّد تلقائيًا من العنوان"
          />
          <p className="mt-1.5 text-xs text-fg/45">
            سيظهر المشروع على: /portfolio/{slug || "…"}
          </p>
        </div>

        <div>
          <Label htmlFor="date">تاريخ المشروع</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="category">التصنيف</Label>
          <Select
            id="category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="">بدون تصنيف</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="status">حالة النشر</Label>
          <Select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="draft">مسودة (غير ظاهر)</option>
            <option value="published">منشور (ظاهر في الموقع)</option>
          </Select>
        </div>

        <div>
          <Label htmlFor="sort_order">ترتيب الظهور</Label>
          <Input
            id="sort_order"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          />
          <p className="mt-1.5 text-xs text-fg/45">
            أصغر الرقم = يظهر أولًا
          </p>
        </div>
      </div>

      <div>
        <Label htmlFor="description">وصف المشروع</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          placeholder="وصف قصير يوضّح فكرة المشروع وأسلوب التصوير..."
        />
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="flex items-center gap-4">
        <Button type="submit" variant="solid" size="lg" disabled={loading}>
          {loading ? (
            "جارٍ الحفظ..."
          ) : (
            <>
              <Save className="h-4 w-4" />
              {isEdit ? "حفظ التعديلات" : "إنشاء المشروع"}
            </>
          )}
        </Button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-full px-5 py-3 text-sm text-fg/55 transition hover:text-fg"
        >
          إلغاء
        </button>
      </div>
    </form>
  );
}
