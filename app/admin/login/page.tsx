"use client";

import * as React from "react";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Mail, ArrowRight, Loader2, ShieldCheck } from "lucide-react";

import { Button, Label } from "@/components/ui/primitives";
import { PasswordInput } from "@/components/admin/PasswordInput";
import { loginAction, requestPasswordResetAction } from "@/lib/actions/auth";

type Mode = "login" | "reset";

const QUERY_MESSAGES: Record<string, { tone: "error" | "notice"; text: string }> = {
  forbidden: {
    tone: "error",
    text: "الحساب الحالي لا يملك صلاحية الدخول إلى لوحة التحكم. سجّل الدخول بحساب المدير.",
  },
  "link-expired": {
    tone: "error",
    text: "رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.",
  },
};

const fieldClass =
  "border-white/15 bg-ink-950/60 text-white placeholder:text-white/30 focus:border-accent/70";

export default function AdminLoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-5 py-12">
      {/* توهج خفيف ثابت (بدون حركة) */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-accent/10 blur-3xl"
      />
      <div className="relative w-full max-w-md">
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-accent" aria-label="جارٍ التحميل" />
            </div>
          }
        >
          <LoginContent />
        </Suspense>
      </div>
    </main>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = React.useState<Mode>("login");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const [email, setEmail] = React.useState("");

  const nextParam = searchParams.get("next") ?? "/admin";
  // حماية: السماح بالمسارات الداخلية ضمن /admin فقط (تجنّب إعادة التوجيه المفتوح)
  const nextUrl =
    nextParam.startsWith("/admin") && !nextParam.startsWith("/admin/login") && !nextParam.startsWith("//")
      ? nextParam
      : "/admin";
  const notConfigured = searchParams.get("not-configured") === "1";

  // رسائل قادمة من عمليات التوجيه
  React.useEffect(() => {
    const err = searchParams.get("error");
    if (err && QUERY_MESSAGES[err]) {
      setError(QUERY_MESSAGES[err].text);
      if (err === "link-expired") setMode("reset");
    } else if (searchParams.get("logged-out") === "1") {
      setNotice("تم تسجيل الخروج بنجاح.");
    }
  }, [searchParams]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError("");
    setNotice("");
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const result = await loginAction(new FormData(e.currentTarget));
      if (result.ok) {
        setNotice("تم تسجيل الدخول. جارٍ فتح لوحة التحكم…");
        router.replace(nextUrl);
        router.refresh();
        return;
      }
      setError(result.error);
    } catch {
      setError("حدث خطأ غير متوقع. حاول مرة أخرى.");
    }
    setLoading(false);
  };

  const handleReset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const result = await requestPasswordResetAction(new FormData(e.currentTarget));
      if (result.ok) setNotice(result.message ?? "");
      else setError(result.error);
    } catch {
      setError("حدث خطأ غير متوقع. حاول مرة أخرى.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-8 text-center">
        <span className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-on-accent shadow-lg shadow-accent/20">
          <span className="font-display text-lg font-bold">ع</span>
        </span>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
          {mode === "login" ? "دخول لوحة التحكم" : "استعادة كلمة المرور"}
        </h1>
        <p className="mt-2 text-sm text-white/60">
          {mode === "login"
            ? "سجّل الدخول لإدارة الأعمال والرسائل ومحتوى الموقع."
            : "أدخل بريد الدخول وسنرسل لك رابطًا لتعيين كلمة مرور جديدة."}
        </p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        {notConfigured && (
          <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
            Supabase غير مُعدّ بعد. أضف متغيرات البيئة ثم نفّذ{" "}
            <code dir="ltr">npm run db:setup</code> قبل تسجيل الدخول.
          </div>
        )}

        <div aria-live="polite" aria-atomic="true">
          {error && (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm leading-relaxed text-red-300"
            >
              {error}
            </div>
          )}
          {notice && (
            <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm leading-relaxed text-emerald-300">
              {notice}
            </div>
          )}
        </div>

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="space-y-5" noValidate={false}>
            <EmailField id="email" value={email} onChange={setEmail} autoFocus />
            <div>
              <div className="mb-2 flex items-center justify-between">
                <Label htmlFor="password" className="mb-0 text-white/75">
                  كلمة المرور
                </Label>
                <button
                  type="button"
                  onClick={() => switchMode("reset")}
                  className="rounded text-xs text-accent-light transition hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
              <PasswordInput
                id="password"
                name="password"
                required
                autoComplete="current-password"
                className={fieldClass}
                toggleClassName="text-white/60 hover:text-white"
                placeholder="••••••••"
              />
            </div>
            <Button type="submit" size="lg" variant="gold" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جارٍ التحقق…
                </>
              ) : (
                "دخول"
              )}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-5">
            <EmailField id="reset-email" value={email} onChange={setEmail} autoFocus />
            <Button type="submit" size="lg" variant="gold" className="w-full" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جارٍ الإرسال…
                </>
              ) : (
                "إرسال رابط الاستعادة"
              )}
            </Button>
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="w-full rounded-full py-2 text-sm text-white/60 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              العودة إلى تسجيل الدخول
            </button>
          </form>
        )}

        <div className="mt-8 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/45">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded transition hover:text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            العودة إلى الموقع
          </Link>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            اتصال آمن
          </span>
        </div>
      </div>
    </>
  );
}

function EmailField({
  id,
  value,
  onChange,
  autoFocus,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  autoFocus?: boolean;
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-white/75">
        البريد الإلكتروني
      </Label>
      <div className="relative">
        <Mail
          aria-hidden
          className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40"
        />
        <input
          id={id}
          name="email"
          type="email"
          required
          dir="ltr"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`input-base pr-11 text-left ${fieldClass}`}
          placeholder="name@gmail.com"
        />
      </div>
    </div>
  );
}
