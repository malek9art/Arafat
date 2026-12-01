"use client";

import * as React from "react";
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, KeyRound, ArrowLeft, Loader2 } from "lucide-react";

import { Button, Input, Label } from "@/components/ui/primitives";
import {
  loginAction,
  requestPasswordResetAction,
  updatePasswordAction,
} from "@/lib/actions/messages";

type Mode = "login" | "reset";

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950 px-5 py-12">
      <div className="w-full max-w-md">
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-6 w-6 animate-spin text-accent" />
            </div>
          }
        >
          <LoginContent />
        </Suspense>
      </div>
    </div>
  );
}

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = React.useState<Mode>("login");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");
  const [notice, setNotice] = React.useState("");

  const nextParam = searchParams.get("next") ?? "/admin";
  // حماية: السماح بالمسارات الداخلية ضمن /admin فقط (تجنّب إعادة التوجيه المفتوح)
  const nextUrl = nextParam.startsWith("/admin") ? nextParam : "/admin";
  const notConfigured = searchParams.get("not-configured") === "1";

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const fd = new FormData(e.currentTarget);
      const result = await loginAction(fd);
      if (result.ok) {
        // إعادة التوجيه مع تحديث البيانات للاعتراف بالجلسة الجديدة
        router.push(nextUrl);
        router.refresh();
      } else {
        setError(result.error ?? "");
        setLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const fd = new FormData(e.currentTarget);
      const result = await requestPasswordResetAction(fd);
      if (result.ok) {
        setNotice(
          "تم إرسال رابط الاستعادة إلى بريدك. تحقق من صندوق الوارد (وإن لم يظهر، تحقق من البريد غير المهمل)."
        );
      } else {
        setError(result.error ?? "");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);
    try {
      const fd = new FormData(e.currentTarget);
      const result = await updatePasswordAction(fd);
      if (result.ok) {
        setNotice("تم تحديث كلمة المرور بنجاح.");
        e.currentTarget.reset();
      } else {
        setError(result.error ?? "");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="mb-8 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
          {mode === "login" ? "دخول لوحة التحكم" : "استعادة كلمة المرور"}
        </h1>
        <p className="mt-2 text-sm text-white/55">
          {mode === "login"
            ? "سجّل الدخول لإدارة الموقع والمحتوى."
            : "أدخل بريدك لإرسال رابط الاستعادة."}
        </p>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/5 p-8 backdrop-blur-xl">
        {notConfigured && (
          <div className="mb-5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400">
            Supabase غير مُعدّ بعد. أكمل ملف <code>.env.local</code> ثم طبّق الإعداد
            عبر <code>npm run db:setup</code> قبل تسجيل الدخول.
          </div>
        )}
        {error && (
          <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
            {notice}
          </div>
        )}

        {mode === "login" ? (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  className="border-white/15 bg-ink-950/60 text-white placeholder:text-white/30"
                  placeholder="admin@example.com"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <Label htmlFor="password">كلمة المرور</Label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("reset");
                    setError("");
                  }}
                  className="text-xs text-accent-light transition hover:text-accent"
                >
                  نسيت كلمة المرور؟
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  className="border-white/15 bg-ink-950/60 text-white placeholder:text-white/30"
                  placeholder="••••••••"
                />
              </div>
            </div>
            <Button
              type="submit"
              size="lg"
              variant="gold"
              className="w-full"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جارٍ التحقق...
                </>
              ) : (
                "دخول"
              )}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-5">
            <div>
              <Label htmlFor="reset-email">البريد الإلكتروني</Label>
              <Input
                id="reset-email"
                name="email"
                type="email"
                required
                autoComplete="username"
                className="border-white/15 bg-ink-950/60 text-white placeholder:text-white/30"
                placeholder="admin@example.com"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              variant="gold"
              className="w-full"
              disabled={loading}
            >
              {loading ? "جارٍ الإرسال..." : "إرسال رابط الاستعادة"}
            </Button>
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setNotice("");
              }}
              className="w-full rounded-full py-2 text-sm text-white/55 transition hover:text-white"
            >
              العودة إلى تسجيل الدخول
            </button>
          </form>
        )}

        {/* تغيير كلمة المرور (عند وجود جلسة) */}
        <div className="mt-8 border-t border-white/10 pt-6">
          <ChangePasswordForm onChange={handleChangePassword} loading={loading} />
        </div>

        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/45 transition hover:text-white/70"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          العودة إلى الموقع
        </Link>
      </div>
    </>
  );
}

function ChangePasswordForm({
  onChange,
  loading,
}: {
  onChange: (e: React.FormEvent<HTMLFormElement>) => void;
  loading: boolean;
}) {
  return (
    <form onSubmit={onChange} className="space-y-4">
      <p className="flex items-center gap-2 text-xs text-white/45">
        <KeyRound className="h-3.5 w-3.5" />
        تغيير كلمة المرور (يتطلب جلسة نشطة)
      </p>
      <div>
        <Label htmlFor="new_password">كلمة المرور الجديدة</Label>
        <Input
          id="new_password"
          name="new_password"
          type="password"
          minLength={8}
          autoComplete="new-password"
          className="border-white/15 bg-ink-950/60 text-white placeholder:text-white/30"
          placeholder="8 أحرف على الأقل"
        />
      </div>
      <Button
        type="submit"
        size="sm"
        variant="outline"
        className="border-white/20 text-white hover:border-white/50 w-full"
        disabled={loading}
      >
        تحديث كلمة المرور
      </Button>
    </form>
  );
}
