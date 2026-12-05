import * as React from "react";
import Link from "next/link";

import { AdminNav } from "@/components/admin/AdminNav";
import { getAdminUser, requireAdmin } from "@/lib/auth";
import { getNewMessagesCount, getPendingTestimonialsCount } from "@/lib/db";

// لوحة التحكم تعرض بيانات حيّة وتعتمد على جلسة الدخول — لا تخزين مؤقت أبدًا
export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAdmin();
  const [user, newMessages, pendingTestimonials] = await Promise.all([
    getAdminUser(),
    getNewMessagesCount(),
    getPendingTestimonialsCount(),
  ]);

  return (
    <div className="min-h-screen bg-bg">
      {/* الشريط العلوي البسيط (على الجوال) */}
      <header className="sticky top-0 z-30 border-b border-fg/12 bg-bg/85 backdrop-blur-xl lg:hidden">
        <div className="flex h-16 items-center justify-between px-5">
          <Link
            href="/admin"
            className="font-display text-base font-semibold tracking-tight"
          >
            {profile.full_name}
          </Link>
          <span className="text-2xs uppercase tracking-widest text-fg/40">
            لوحة التحكم
          </span>
        </div>
      </header>

      <div className="flex min-h-screen">
        <AdminNav newMessages={newMessages} pendingTestimonials={pendingTestimonials} email={user.email} />
        <div className="min-w-0 flex-1 px-5 py-10 sm:px-8 sm:py-12 lg:px-12 lg:py-14">
          {children}
        </div>
      </div>
    </div>
  );
}
