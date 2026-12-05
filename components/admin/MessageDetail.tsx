"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { actionErrorMessage } from "@/lib/client-image";
import { buildSocialUrl } from "@/lib/social";

import { Button, Card } from "@/components/ui/primitives";
import { deleteMessage, updateMessageStatus } from "@/lib/actions/messages";
import { cn } from "@/lib/utils";
import type { ContactMessage, MessageStatus } from "@/lib/types";

const statusLabel: Record<MessageStatus, string> = {
  new: "جديدة",
  following: "قيد المتابعة",
  done: "مكتملة",
};

const SERVICE_LABELS: Record<string, string> = {
  events: "تصوير الفعاليات",
  bts: "تصوير الكواليس",
  celebrations: "الاحتفالات",
  conferences: "المؤتمرات",
  other: "أخرى",
};

export function MessageDetail({ message }: { message: ContactMessage }) {
  const router = useRouter();
  const [pending, setPending] = React.useState(false);
  const [status, setStatus] = React.useState<MessageStatus>(message.status);
  React.useEffect(() => setStatus(message.status), [message.status]);

  const whatsapp = message.phone ? buildSocialUrl("whatsapp", message.phone) : "";
  const greeting = encodeURIComponent(`مرحبًا ${message.name}، شكرًا لتواصلك مع عرفات المقرعي بخصوص طلب التصوير.`);

  const handleStatus = async (next: MessageStatus) => {
    setPending(true);
    const prev = status;
    setStatus(next);
    try {
      await updateMessageStatus(message.id, next);
      router.refresh();
    } catch (err) {
      setStatus(prev);
      window.alert(actionErrorMessage(err, "تعذّر إتمام العملية. حاول مرة أخرى."));
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("حذف هذه الرسالة؟ لا يمكن التراجع.")) return;
    setPending(true);
    try {
      await deleteMessage(message.id);
      router.push("/admin/messages");
      router.refresh();
    } catch (err) {
      window.alert(actionErrorMessage(err, "تعذّر إتمام العملية. حاول مرة أخرى."));
      setPending(false);
    }
  };

  const rows: { label: string; value: string }[] = [
    ...(message.email ? [{ label: "البريد الإلكتروني", value: message.email }] : []),
    ...(message.phone
      ? [{ label: "رقم الهاتف", value: message.phone }]
      : []),
    ...(message.service_type
      ? [{ label: "نوع المناسبة", value: SERVICE_LABELS[message.service_type] ?? message.service_type }]
      : []),
    ...(message.event_date
      ? [{ label: "تاريخ المناسبة", value: message.event_date }]
      : []),
    ...(message.event_location
      ? [{ label: "موقع المناسبة", value: message.event_location }]
      : []),
    {
      label: "تاريخ الرسالة",
      value: new Date(message.created_at).toLocaleString("ar-SA"),
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
      <div className="space-y-6">
        <Card className="p-6">
          <h2 className="mb-4 text-sm font-medium tracking-wide text-fg/55">
            معلومات الاتصال
          </h2>
          <dl className="space-y-4">
            {rows.map((row) => (
              <div key={row.label} className="flex justify-between gap-4">
                <dt className="shrink-0 text-sm text-fg/50">
                  {row.label}
                </dt>
                <dd className="text-right text-sm font-medium break-all">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          {/* ردّ سريع */}
          <div className="mt-6 flex flex-wrap gap-2 border-t border-fg/10 pt-5">
            {whatsapp && (
              <a
                href={`${whatsapp}?text=${greeting}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                رد عبر واتساب
              </a>
            )}
            {message.phone && (
              <a
                href={`tel:${message.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-2 rounded-full border border-fg/15 px-4 py-2 text-sm transition hover:border-fg/40"
              >
                <Phone className="h-4 w-4" aria-hidden />
                اتصال
              </a>
            )}
            {message.email && (
              <a
                href={`mailto:${message.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-fg/15 px-4 py-2 text-sm transition hover:border-fg/40"
              >
                <Mail className="h-4 w-4" aria-hidden />
                بريد
              </a>
            )}
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="text-sm font-medium tracking-wide text-fg/55">
            الحالة
          </h2>
          <div className="flex flex-wrap gap-2">
            {(["new", "following", "done"] as MessageStatus[]).map((s) => (
              <button
                key={s}
                type="button"
                disabled={pending}
                onClick={() => handleStatus(s)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition",
                  status === s
                    ? "border-accent bg-accent/10 text-accent"
                    : "border-fg/15 text-fg/65 hover:border-fg/40"
                )}
              >
                {statusLabel[s]}
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={handleDelete}
            disabled={pending}
          >
            حذف الرسالة
          </Button>
        </Card>
      </div>

      <Card className="p-6 sm:p-8">
        <h2 className="mb-4 text-sm font-medium tracking-wide text-fg/55">
          محتوى الرسالة
        </h2>
        <p className="whitespace-pre-wrap text-lg leading-[2] text-fg/85">
          {message.message}
        </p>
      </Card>
    </div>
  );
}
