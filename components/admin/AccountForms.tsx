"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Mail, Loader2 } from "lucide-react";

import { Alert, Button, Card, Label } from "@/components/ui/primitives";
import { PasswordInput } from "./PasswordInput";
import { changeEmailAction, changePasswordAction } from "@/lib/actions/auth";

type Status = { tone: "error" | "success"; text: string } | null;

function useSubmit(
  action: (fd: FormData) => Promise<{ ok: true; message?: string } | { ok: false; error: string }>,
  onSuccess?: () => void
) {
  const [pending, setPending] = React.useState(false);
  const [status, setStatus] = React.useState<Status>(null);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setPending(true);
    setStatus(null);
    try {
      const res = await action(new FormData(form));
      if (res.ok) {
        setStatus({ tone: "success", text: res.message ?? "تم الحفظ." });
        form.reset();
        onSuccess?.();
      } else {
        setStatus({ tone: "error", text: res.error });
      }
    } catch {
      setStatus({ tone: "error", text: "حدث خطأ غير متوقع. حاول مرة أخرى." });
    } finally {
      setPending(false);
    }
  };

  return { pending, status, onSubmit };
}

function StatusMessage({ status }: { status: Status }) {
  return (
    <div aria-live="polite">
      {status && (
        <Alert tone={status.tone} className="mb-5">
          <span role={status.tone === "error" ? "alert" : undefined}>{status.text}</span>
        </Alert>
      )}
    </div>
  );
}

export function AccountForms({
  email,
  recovering,
}: {
  email: string;
  recovering: boolean;
}) {
  const router = useRouter();
  const [isRecovery, setIsRecovery] = React.useState(recovering);

  const password = useSubmit(changePasswordAction, () => setIsRecovery(false));
  const emailForm = useSubmit(changeEmailAction, () => router.refresh());

  return (
    <div className="space-y-6">
      {/* كلمة المرور */}
      <Card className="p-6 sm:p-8" id="password">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
          <KeyRound className="h-5 w-5 text-accent" aria-hidden />
          {isRecovery ? "تعيين كلمة مرور جديدة" : "تغيير كلمة المرور"}
        </h2>
        <p className="mb-6 mt-1 text-sm text-fg/55">
          {isRecovery
            ? "فتحت رابط الاستعادة بنجاح. اختر كلمة مرور جديدة الآن (الرابط صالح لمدة 15 دقيقة)."
            : "استخدم 8 أحرف على الأقل، ويُفضَّل مزج الحروف والأرقام والرموز."}
        </p>

        <StatusMessage status={password.status} />

        <form onSubmit={password.onSubmit} className="space-y-5">
          {/* حقل مخفي لمساعدة مديري كلمات المرور على ربط الحساب */}
          <input type="email" name="username" autoComplete="username" value={email} readOnly hidden />
          {!isRecovery && (
            <div>
              <Label htmlFor="current_password">كلمة المرور الحالية</Label>
              <PasswordInput
                id="current_password"
                name="current_password"
                required
                autoComplete="current-password"
              />
            </div>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="new_password">كلمة المرور الجديدة</Label>
              <PasswordInput
                id="new_password"
                name="new_password"
                required
                minLength={8}
                autoComplete="new-password"
                aria-describedby="pw-hint"
              />
              <p id="pw-hint" className="mt-1.5 text-xs text-fg/45">
                8 أحرف على الأقل
              </p>
            </div>
            <div>
              <Label htmlFor="confirm_password">تأكيد كلمة المرور</Label>
              <PasswordInput
                id="confirm_password"
                name="confirm_password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </div>
          </div>
          <Button type="submit" variant="gold" disabled={password.pending}>
            {password.pending && <Loader2 className="h-4 w-4 animate-spin" />}
            حفظ كلمة المرور
          </Button>
        </form>
      </Card>

      {/* بريد الدخول */}
      <Card className="p-6 sm:p-8" id="email">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
          <Mail className="h-5 w-5 text-accent" aria-hidden />
          تغيير بريد الدخول
        </h2>
        <p className="mb-6 mt-1 text-sm text-fg/55">
          البريد المستخدم لتسجيل الدخول واستلام روابط استعادة كلمة المرور. لا يغيّر
          بريد التواصل الظاهر للزوار (يُعدَّل من «محتوى الموقع»).
        </p>

        <StatusMessage status={emailForm.status} />

        <form onSubmit={emailForm.onSubmit} className="space-y-5">
          <div>
            <Label htmlFor="new_email">البريد الجديد</Label>
            <input
              id="new_email"
              name="email"
              type="email"
              required
              dir="ltr"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              className="input-base text-left"
              placeholder="name@gmail.com"
            />
          </div>
          <div>
            <Label htmlFor="email_current_password">كلمة المرور الحالية للتأكيد</Label>
            <PasswordInput
              id="email_current_password"
              name="current_password"
              required
              autoComplete="current-password"
            />
          </div>
          <Button type="submit" variant="outline" disabled={emailForm.pending}>
            {emailForm.pending && <Loader2 className="h-4 w-4 animate-spin" />}
            تحديث البريد
          </Button>
        </form>
      </Card>
    </div>
  );
}
