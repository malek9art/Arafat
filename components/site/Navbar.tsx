"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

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
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-all duration-500 ease-out",
        scrolled
          ? "border-b border-fg/12 bg-bg/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <nav className="container-luxe flex h-[4.5rem] items-center justify-between gap-6 md:h-20">
        {/* الكلمة البصرية (Wordmark) */}
        <Link
          href="/"
          className="group flex items-center gap-3"
          aria-label={`الانتقال إلى الصفحة الرئيسية لـ ${siteName}`}
        >
          <span className="font-display text-lg font-semibold tracking-tight transition-colors group-hover:text-accent">
            {siteName}
          </span>
          <span className="hidden h-4 w-px bg-fg/20 sm:block" />
          <span className="hidden text-2xs font-medium uppercase tracking-widest text-fg/45 sm:block">
            Photographer
          </span>
        </Link>

        {/* روابط رئيسية */}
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
                  "relative rounded-full px-5 py-2 text-sm tracking-wide transition-colors duration-300",
                  active ? "text-fg" : "text-fg/55 hover:text-fg"
                )}
              >
                {link.label}
                <span
                  className={cn(
                    "absolute inset-x-5 -bottom-0.5 h-px origin-right scale-x-0 bg-accent transition-transform duration-300 ease-out",
                    active && "scale-x-100 origin-left"
                  )}
                />
              </Link>
            );
          })}
        </div>

        {/* إجراءات */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/contact"
            className="hidden rounded-full bg-fg px-6 py-2.5 text-sm font-medium text-bg transition-all duration-300 hover:opacity-90 md:inline-flex"
          >
            حجز جلسة
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="فتح القائمة"
            aria-expanded={open}
            className={cn(
              "inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors md:hidden",
              scrolled
                ? "border-fg/20 text-fg/70"
                : "border-white/25 text-white/80"
            )}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* القائمة على الجوال */}
      {open && (
        <div className="animate-slide-down border-t border-fg/12 bg-bg/95 backdrop-blur-xl md:hidden">
          <div className="container-luxe flex flex-col gap-1 py-5">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-4 py-3.5 text-base text-fg/70 transition hover:bg-fg/5 hover:text-fg"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/contact"
              className="mt-2 rounded-lg bg-fg px-4 py-3.5 text-center text-base font-medium text-bg"
            >
              حجز جلسة تصوير
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
