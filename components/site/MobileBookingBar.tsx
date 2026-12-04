"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarHeart } from "lucide-react";

import { useI18n } from "./i18n";
import { cn } from "@/lib/utils";

/**
 * شريط حجز ثابت أسفل الشاشة على الجوال فقط — لإبقاء دعوة الحجز ظاهرة دومًا.
 * يختفي عند الاقتراب من نهاية الصفحة حتى لا يغطّي التذييل أو دعوة التواصل.
 */
export function MobileBookingBar() {
  const { t } = useI18n();
  const pathname = usePathname();
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => {
      const scrolled = window.scrollY;
      const nearBottom =
        window.innerHeight + scrolled >
        document.documentElement.scrollHeight - 720;
      setVisible(scrolled > 480 && !nearBottom);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // لا حاجة للشريط في صفحة التواصل (النموذج ظاهر) ولا في لوحة التحكم
  if (pathname?.startsWith("/contact") || pathname?.startsWith("/admin")) return null;

  return (
    <div
      aria-hidden={!visible}
      inert={!visible ? true : undefined}
      className={cn(
        "dark fixed inset-x-0 bottom-0 z-[80] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition-all duration-500 ease-out md:hidden",
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-6 opacity-0"
      )}
    >
      <div className="rounded-2xl border border-white/10 bg-ink-950/90 p-2 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl">
        <Link
          href="/contact"
          className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-accent px-6 py-3.5 text-sm font-semibold text-on-accent transition hover:bg-accent-light"
        >
          <CalendarHeart className="h-4 w-4" aria-hidden />
          {t("mobile.book")}
        </Link>
      </div>
    </div>
  );
}
