"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  EyeOff,
  Trash2,
  Star,
  Pencil,
  Plus,
  RotateCcw,
  Loader2,
  X,
  Inbox,
} from "lucide-react";

import { Badge, Button, Label } from "@/components/ui/primitives";
import { StarRatingInput, StarsDisplay } from "@/components/ui/Stars";
import {
  deleteTestimonial,
  saveTestimonialAsAdmin,
  setTestimonialStatus,
  toggleTestimonialFeatured,
} from "@/lib/actions/testimonials";
import type { Testimonial, TestimonialStatus } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

type Result = { ok: true; message?: string } | { ok: false; error: string };

const EVENT_LABELS: Record<string, string> = {
  events: "تصوير الفعاليات",
  bts: "تصوير الكواليس",
  celebrations: "الاحتفالات",
  conferences: "المؤتمرات",
  other: "مناسبة أخرى",
};
const RATING_LABELS = ["ضعيف", "مقبول", "جيد", "جيد جدًا", "ممتاز"];

const TABS: { key: TestimonialStatus; label: string }[] = [
  { key: "pending", label: "بانتظار المراجعة" },
  { key: "approved", label: "منشورة" },
  { key: "rejected", label: "مخفية" },
];

export function TestimonialsManager({ items }: { items: Testimonial[] }) {
  const router = useRouter();
  const counts = React.useMemo(() => {
    const c = { pending: 0, approved: 0, rejected: 0 } as Record<TestimonialStatus, number>;
    for (const i of items) c[i.status]++;
    return c;
  }, [items]);

  const [tab, setTab] = React.useState<TestimonialStatus>(counts.pending > 0 ? "pending" : "approved");
  const [busy, setBusy] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [editing, setEditing] = React.useState<Testimonial | "new" | null>(null);

  const run = async (key: string, fn: () => Promise<Result>) => {
    setBusy(key);
    setStatus(null);
    try {
      const res = await fn();
      setStatus(res.ok ? { tone: "success", text: res.message ?? "تم." } : { tone: "error", text: res.error });
      if (res.ok) router.refresh();
      return res.ok;
    } catch {
      setStatus({ tone: "error", text: "حدث خطأ غير متوقع." });
      return false;
    } finally {
      setBusy(null);
    }
  };

  const list = items.filter((i) => i.status === tab);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* التبويبات */}
        <div role="tablist" aria-label="تصفية الآراء" className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              type="button"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                tab === t.key
                  ? "border-fg bg-fg text-bg"
                  : "border-fg/15 text-fg/70 hover:border-fg/40 hover:text-fg"
              )}
            >
              {t.label}
              <span
                className={cn(
                  "min-w-[1.25rem] rounded-full px-1.5 text-center text-2xs font-semibold",
                  tab === t.key ? "bg-bg/20" : t.key === "pending" && counts.pending > 0 ? "bg-accent text-on-accent" : "bg-fg/10"
                )}
              >
                {counts[t.key]}
              </span>
            </button>
          ))}
        </div>
        <Button variant="outline" size="sm" onClick={() => setEditing("new")}>
          <Plus className="h-4 w-4" />
          إضافة رأي يدويًا
        </Button>
      </div>

      <div aria-live="polite">
        {status && (
          <div
            role={status.tone === "error" ? "alert" : undefined}
            className={cn(
              "rounded-xl border px-4 py-3 text-sm",
              status.tone === "error"
                ? "border-red-500/30 bg-red-500/5 text-red-600 dark:text-red-400"
                : "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400"
            )}
          >
            {status.text}
          </div>
        )}
      </div>

      {editing && (
        <TestimonialEditor
          item={editing === "new" ? null : editing}
          busy={busy === "save"}
          onCancel={() => setEditing(null)}
          onSave={async (fd) => {
            const ok = await run("save", () => saveTestimonialAsAdmin(fd));
            if (ok) {
              setEditing(null);
              if (!fd.get("id")) setTab("approved");
            }
          }}
        />
      )}

      {list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-fg/15 p-12 text-center">
          <Inbox className="h-8 w-8 text-fg/30" aria-hidden />
          <p className="text-sm text-fg/55">
            {tab === "pending"
              ? "لا توجد آراء جديدة بانتظار المراجعة."
              : tab === "approved"
                ? "لا توجد آراء منشورة بعد. وافق على رأي من «بانتظار المراجعة» أو أضف رأيًا يدويًا."
                : "لا توجد آراء مخفية."}
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {list.map((item) => (
            <li key={item.id} className="rounded-2xl border border-fg/12 bg-bg/40 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-2 font-medium" dir="auto">
                    {item.name}
                    {item.featured && <Badge tone="accent">مميّز</Badge>}
                    {item.source === "admin" && <Badge tone="neutral">أُضيف من الإدارة</Badge>}
                  </p>
                  <p className="mt-1 text-xs text-fg/50">
                    {[item.event_type ? EVENT_LABELS[item.event_type] ?? item.event_type : null, formatDateTime(item.created_at)]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <StarsDisplay value={item.rating} />
              </div>

              <p className="mt-4 whitespace-pre-line text-sm leading-loose text-fg/85" dir="auto">
                {item.message}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-fg/10 pt-4">
                {item.status !== "approved" && (
                  <Button
                    size="sm"
                    variant="gold"
                    disabled={busy !== null}
                    onClick={() => run(`a-${item.id}`, () => setTestimonialStatus(item.id, "approved"))}
                  >
                    {busy === `a-${item.id}` ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    موافقة ونشر
                  </Button>
                )}
                {item.status === "approved" && (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy !== null}
                    onClick={() => run(`f-${item.id}`, () => toggleTestimonialFeatured(item.id, !item.featured))}
                  >
                    <Star className={cn("h-4 w-4", item.featured && "fill-accent text-accent")} />
                    {item.featured ? "إلغاء التمييز" : "تمييز (يظهر أولًا)"}
                  </Button>
                )}
                {item.status !== "rejected" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy !== null}
                    onClick={() => run(`r-${item.id}`, () => setTestimonialStatus(item.id, "rejected"))}
                  >
                    <EyeOff className="h-4 w-4" />
                    {item.status === "approved" ? "إخفاء من الموقع" : "رفض"}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={busy !== null}
                    onClick={() => run(`p-${item.id}`, () => setTestimonialStatus(item.id, "pending"))}
                  >
                    <RotateCcw className="h-4 w-4" />
                    إعادة للمراجعة
                  </Button>
                )}
                <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => setEditing(item)}>
                  <Pencil className="h-4 w-4" />
                  تعديل
                </Button>
                <Button
                  size="sm"
                  variant="danger"
                  className="ms-auto"
                  disabled={busy !== null}
                  onClick={() => {
                    if (!window.confirm(`حذف رأي «${item.name}» نهائيًا؟`)) return;
                    run(`d-${item.id}`, () => deleteTestimonial(item.id));
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                  حذف
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TestimonialEditor({
  item,
  busy,
  onCancel,
  onSave,
}: {
  item: Testimonial | null;
  busy: boolean;
  onCancel: () => void;
  onSave: (fd: FormData) => void;
}) {
  const [rating, setRating] = React.useState(item?.rating ?? 5);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        fd.set("rating", String(rating));
        onSave(fd);
      }}
      className="space-y-5 rounded-2xl border border-accent/30 bg-accent/[0.04] p-5 sm:p-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-medium">{item ? "تعديل الرأي" : "إضافة رأي (يُنشر مباشرة)"}</h3>
        <button
          type="button"
          onClick={onCancel}
          aria-label="إغلاق"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/50 hover:bg-fg/5"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {!item && (
        <p className="text-xs text-fg/55">
          لآراء وصلتك من العملاء عبر واتساب أو البريد — أضفها فقط بموافقة صاحبها.
        </p>
      )}
      {item && <input type="hidden" name="id" value={item.id} />}
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="te-name">اسم العميل</Label>
          <input id="te-name" name="name" required defaultValue={item?.name ?? ""} className="input-base" />
        </div>
        <div>
          <Label htmlFor="te-event">نوع المناسبة</Label>
          <select id="te-event" name="event_type" defaultValue={item?.event_type ?? ""} className="input-base">
            <option value="">بدون</option>
            {Object.entries(EVENT_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <StarRatingInput name="te-rating" value={rating} onChange={setRating} legend="التقييم" labels={RATING_LABELS} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="te-message">نص الرأي</Label>
          <textarea
            id="te-message"
            name="message"
            required
            rows={4}
            defaultValue={item?.message ?? ""}
            className="input-base resize-y"
          />
        </div>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          إلغاء
        </Button>
        <Button type="submit" variant="solid" size="sm" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          حفظ
        </Button>
      </div>
    </form>
  );
}
