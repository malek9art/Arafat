"use client";

import * as React from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

import { Button, Input, Label, Textarea, Select } from "@/components/ui/primitives";
import { sendContactMessage } from "@/lib/actions/messages";
import { useI18n } from "./i18n";

const EVENT_TYPES = ["events", "bts", "celebrations", "conferences", "other"] as const;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function ContactForm(_props: { profileEmail?: string | null }) {
  const { t } = useI18n();
  const [status, setStatus] = React.useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMsg, setErrorMsg] = React.useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // نحفظ مرجع النموذج قبل أي await: e.currentTarget يصبح null بعد انتهاء الحدث،
    // وكان استدعاء reset() عليه يُظهر رسالة خطأ للزائر رغم وصول طلبه بنجاح.
    const form = e.currentTarget;
    setStatus("loading");
    setErrorMsg("");
    try {
      const result = await sendContactMessage(new FormData(form));
      if (result.ok) {
        setStatus("success");
        form.reset();
      } else {
        setStatus("error");
        setErrorMsg(result.error || t("form.errorGeneric"));
      }
    } catch {
      setStatus("error");
      setErrorMsg(t("form.errorGeneric"));
    }
    // إظهار رسالة النتيجة (أعلى النموذج) للزائر
    requestAnimationFrame(() =>
      form.parentElement?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  };

  return (
    <div className="w-full">
      {status === "success" && (
        <div role="status" className="mb-6 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            <p className="font-medium">{t("form.successTitle")}</p>
            <p className="mt-1 text-sm text-emerald-700/70 dark:text-emerald-400/70">
              {t("form.successBody")}
            </p>
          </div>
        </div>
      )}

      {status === "error" && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-500/30 bg-red-500/5 p-5 text-red-600 dark:text-red-400">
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
            <Label htmlFor="name">{t("form.name")}</Label>
            <Input id="name" name="name" required autoComplete="name" placeholder="اسمك الكامل" />
          </div>
          <div>
            <Label htmlFor="email">{t("form.email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              dir="ltr"
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="phone">{t("form.phone")}</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              required
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              placeholder="05xxxxxxxx"
            />
          </div>
          <div>
            <Label htmlFor="service_type">{t("form.eventType")}</Label>
            <Select id="service_type" name="service_type" defaultValue="">
              <option value="" disabled>
                {t("form.eventTypePlaceholder")}
              </option>
              {EVENT_TYPES.map((s) => (
                <option key={s} value={s}>
                  {t(`et.${s}`)}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <Label htmlFor="event_date">{t("form.date")}</Label>
            <Input id="event_date" name="event_date" type="date" />
          </div>
          <div>
            <Label htmlFor="event_location">{t("form.location")}</Label>
            <Input
              id="event_location"
              name="event_location"
              placeholder="المدينة / المكان"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="message">{t("form.message")}</Label>
          <Textarea
            id="message"
            name="message"
            required
            rows={5}
            placeholder={t("form.messagePlaceholder")}
          />
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" size="lg" disabled={status === "loading"}>
            {status === "loading" ? (
              <>{t("form.sending")}</>
            ) : (
              <>
                <Send className="h-4 w-4" />
                {t("form.submit")}
              </>
            )}
          </Button>
          <span className="text-xs text-fg/65">{t("form.privacy")}</span>
        </div>
      </form>
    </div>
  );
}
