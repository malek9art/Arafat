"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderOpen,
  Images,
  MessageSquare,
  Settings,
  ExternalLink,
  UserCog,
  MessageSquareQuote,
  X,
  Type,
} from "lucide-react";

import { LogoutButton } from "./LogoutButton";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "لوحة المعلومات", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "المشاريع", icon: FolderOpen },
  { href: "/admin/images", label: "الصور", icon: Images },
  { href: "/admin/messages", label: "الرسائل", icon: MessageSquare },
  { href: "/admin/testimonials", label: "آراء العملاء", icon: MessageSquareQuote },
  { href: "/admin/content", label: "محتوى الموقع", icon: Settings },
  { href: "/admin/texts", label: "نصوص الموقع", icon: Type },
  { href: "/admin/account", label: "الحساب والأمان", icon: UserCog },
];

export function AdminNav({
  newMessages = 0,
  pendingTestimonials = 0,
  email,
}: {
  newMessages?: number;
  pendingTestimonials?: number;
  email?: string | null;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const content = (
    <div className="flex h-full flex-col">
      {/* الكلمة البصرية */}
      <Link
        href="/admin"
        className="flex items-center gap-3 px-6 py-6"
        aria-label="لوحة التحكم"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent text-ink-950">
          <span className="font-display text-sm font-bold">ع</span>
        </span>
        <div className="leading-tight">
          <p className="font-display text-sm font-semibold text-white">
            عرفات المقرعي
          </p>
          <p className="text-2xs uppercase tracking-widest text-white/40">
            لوحة التحكم
          </p>
        </div>
      </Link>

      {/* الروابط */}
      <nav className="flex flex-col gap-1 px-3">
        <p className="px-3 pb-2 pt-2 text-2xs font-medium uppercase tracking-widest text-white/35">
          الإدارة
        </p>
        {navItems.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors",
                active
                  ? "bg-white/10 font-medium text-white"
                  : "text-white/55 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon
                className={cn(
                  "h-4 w-4",
                  active ? "text-accent-light" : "text-white/40"
                )}
              />
              <span className="flex-1">{item.label}</span>
              {(() => {
                const n =
                  item.href === "/admin/messages"
                    ? newMessages
                    : item.href === "/admin/testimonials"
                      ? pendingTestimonials
                      : 0;
                if (!n) return null;
                return (
                  <span
                    className="min-w-[1.5rem] rounded-full bg-accent px-2 py-0.5 text-center text-2xs font-semibold text-on-accent"
                    aria-label={item.href === "/admin/messages" ? `${n} رسائل جديدة` : `${n} آراء بانتظار المراجعة`}
                  >
                    {n}
                  </span>
                );
              })()}
            </Link>
          );
        })}
      </nav>

      {/* التذييل */}
      <div className="mt-auto flex flex-col gap-2 px-3 pt-6">
        <Link
          href="/"
          target="_blank"
          rel="noopener"
          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/55 transition-colors hover:bg-white/5 hover:text-white"
        >
          <ExternalLink className="h-4 w-4 text-white/40" />
          عرض الموقع
        </Link>
        {email && (
          <p
            className="truncate px-3 pt-2 text-2xs text-white/40"
            dir="ltr"
            title={email}
          >
            {email}
          </p>
        )}
        <div className="px-3 pb-4">
          <LogoutButton variant="sidebar" />
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* الشريط الجانبي للكمبيوتر */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-e border-white/10 bg-ink-950 lg:block">
        {content}
      </aside>

      {/* زر القائمة على الجوال */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="القائمة الجانبية"
        className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-ink-950 text-white shadow-lg border border-white/10 lg:hidden"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      {/* شريط منسدل على الجوال */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute inset-y-0 right-0 w-72 max-w-[85vw] animate-slide-right overflow-hidden bg-ink-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق القائمة"
              className="absolute right-4 top-5 flex h-9 w-9 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            {content}
          </div>
        </div>
      )}
    </>
  );
}
