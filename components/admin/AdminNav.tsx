"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Images,
  FolderOpen,
  MessageSquare,
  Settings,
} from "lucide-react";

import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin", label: "لوحة المعلومات", icon: LayoutDashboard, exact: true },
  { href: "/admin/projects", label: "المشاريع", icon: FolderOpen },
  { href: "/admin/images", label: "الصور", icon: Images },
  { href: "/admin/messages", label: "الرسائل", icon: MessageSquare },
  { href: "/admin/content", label: "محتوى الموقع", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const content = (
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition",
              active
                ? "bg-accent/10 font-medium text-accent"
                : "text-[var(--fg)]/65 hover:bg-[var(--fg)]/5 hover:text-[var(--fg)]"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <aside className="hidden w-56 shrink-0 lg:block">
        <p className="mb-4 px-4 text-2xs uppercase tracking-[0.3em] text-[var(--fg)]/40">
          الإدارة
        </p>
        {content}
      </aside>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="القائمة الجانبية"
        className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-accent/40 bg-accent text-ink-950 shadow-lg lg:hidden"
      >
        {open ? (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
        ) : (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" /></svg>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink-950/40 lg:hidden"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute inset-y-0 right-0 w-64 max-w-[80vw] border-l border-[var(--fg)]/10 bg-[var(--bg)] p-6 animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </div>
        </div>
      )}
    </>
  );
}
