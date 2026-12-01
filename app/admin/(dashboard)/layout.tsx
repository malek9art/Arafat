import * as React from "react";
import Link from "next/link";
import { Camera, LogOut } from "lucide-react";

import { AdminNav } from "@/components/admin/AdminNav";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { requireAdmin } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await requireAdmin();

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {/* الشريط العلوي */}
      <header className="sticky top-0 z-40 border-b border-[var(--fg)]/10 bg-[var(--bg)]/85 backdrop-blur-xl">
        <div className="container-wide flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/40 text-accent">
              <Camera className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-semibold tracking-wide">
                {profile.full_name}
              </p>
              <p className="text-2xs text-[var(--fg)]/45">لوحة التحكم</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="rounded-full border border-[var(--fg)]/15 px-4 py-2 text-sm text-[var(--fg)]/70 transition hover:text-accent hover:border-accent/40"
            >
              عرض الموقع
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="container-wide flex gap-10 py-10">
        <AdminNav />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
