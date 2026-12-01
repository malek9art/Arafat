"use client";

import * as React from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

import { Button, Input, Label, Textarea, Select } from "@/components/ui/primitives";
import { sendContactMessage } from "@/lib/actions/messages";

const SERVICES = [
  "جلسات تصوير شخصية",
  "تصوير أزياء",
  "تصوير حفلات وأفراح",
  "تصوير منتجات وشركات",
  "تصوير طعام",
  "تصوير سفر",
  "أخرى",
];

export function ContactForm({ profileEmail }: { profileEmail?: string | null }) {
  const [status, setStatus] = React.useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = React.useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const fd = new FormData(e.currentTarget);
      const result = await sendContactMessage(fd);
      if (result.silent) {
        // محاولة سبام — نتصرف كأن النجاح
        setStatus("success");
        e.currentTarget.reset();
        return;
      }
      if (result.ok) {
        setStatus("success");
        e.currentTarget.reset();
      } else {
        setStatus("error");
        setErrorMsg(result.error || "حدث خطأ. جرّب مرة أخرى.");
      }
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error ? err.message : "حدث خطأ غير متوقع. جرّب مرة أخرى."
      );
    }
  };

  return (
    <div className="mx-auto w-full max-w-2xl">
      {status === "success" && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-medium">تم إرسال رسالتك بنجاح.</p>
            <p className="mt-1 text-sm text-emerald-700/70 dark:text-emerald-400/70">
              شكرًا لتواصلك، وسأقوم بالرد عليك في أقرب وقت ممكن.
            </p>
          </div>
        </div>
      )}

      {status === "error" && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-5 text-red-600 dark:text-red-400">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <p className="text-sm">{errorMsg}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* حقل حماية من الرسائل المزعجة — مخفي عن المستخدم */}
        <div aria-hidden className="absolute -left-[9999px] top-0 h-0 w-0 overflow-hidden">
          <Label htmlFor="website">موقع</Label>
          <Input
            id="website"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            defaultValue=""
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">الاسم</Label>
            <Input id="name" name="name" required placeholder="اسمك الكامل" />
          </div>
          <div>
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              defaultValue={profileEmail ?? ""}
            />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="phone">رقم الهاتف</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="05xxxxxxxx"
            />
          </div>
          <div>
            <Label htmlFor="service_type">نوع الخدمة</Label>
            <Select id="service_type" name="service_type" defaultValue="">
              <option value="" disabled>
                اختر نوع الخدمة
              </option>
              {SERVICES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="message">الرسالة</Label>
          <Textarea
            id="message"
            name="message"
            required
            rows={5}
            placeholder="أخبرني عن تفاصيل جلسة التصوير التي ترغب بها..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" size="lg" disabled={status === "loading"}>
            {status === "loading" ? (
              <>جارٍ الإرسال...</>
            ) : (
              <>
                <Send className="h-4 w-4" />
                إرسال الرسالة
              </>
            )}
          </Button>
          <span className="text-xs text-[var(--fg)]/45">
            شرط الخصوصية: بياناتك تبقى سرية وتُستخدم للتواصل فقط.
          </span>
        </div>
      </form>
    </div>
  );
}
