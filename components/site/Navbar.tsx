"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Camera } from "lucide-react";

import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/portfolio", label: "الأعمال" },
  { href: "/about", label: "عن المصور" },
  { href: "/contact", label: "تواصل" },
];

export function Navbar({ siteName = "عرفات المقرعي" }: { siteName?: string }) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--fg)]/10 bg-[var(--bg)]/80 backdrop-blur-xl">
      <nav className="container-luxe flex h-16 items-center justify-between gap-4 md:h-20">
        <Link
          href="/"
          className="group flex items-center gap-2.5"
          aria-label={`الانتقال إلى الصفحة الرئيسية لـ ${siteName}`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-accent/40 text-accent transition group-hover:bg-accent group-hover:text-ink-950">
            <Camera className="h-4 w-4" />
          </span>
          <span className="text-lg font-semibold tracking-wide">{siteName}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-full px-5 py-2 text-sm tracking-wide transition-colors",
                  active
                    ? "text-[var(--fg)]"
                    : "text-[var(--fg)]/60 hover:text-[var(--fg)]"
                )}
              >
                {link.label}
                <span
                  className={cn(
                    "absolute inset-x-5 -bottom-0.5 h-px origin-right scale-x-0 bg-accent transition-transform duration-300",
                    active && "scale-x-100 origin-left"
                  )}
                />
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className="hidden rounded-full bg-accent px-5 py-2.5 text-sm font-medium text-ink-950 transition hover:bg-accent-light md:inline-flex"
          >
            حجز جلسة
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="فتح القائمة"
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--fg)]/15 text-[var(--fg)]/70 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-t border-[var(--fg)]/10 md:hidden">
          <div className="container-luxe flex flex-col gap-1 py-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-4 py-3 text-base text-[var(--fg)]/80 transition hover:bg-[var(--fg)]/5 hover:text-[var(--fg)]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className="mt-2 rounded-lg bg-accent px-4 py-3 text-center text-base font-medium text-ink-950"
            >
              حجز جلسة تصوير
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
