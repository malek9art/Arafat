"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/**
 * مؤشر تقدم التمرير في أعلى الصفحة — شريط برونزي دقيق
 * يعكس مدى التمرير عبر المحتوى. يلتزم بإعدادات تقليل الحركة.
 */
export function ScrollProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setProgress(Math.min(100, Math.max(0, pct)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <div
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-right bg-transparent"
      aria-hidden
    >
      <div
        className="h-full bg-accent transition-[width] duration-150 ease-out"
        style={{
          width: `${progress}%`,
          transform: progress > 0 ? "scaleX(1)" : "scaleX(0)",
        }}
      />
    </div>
  );
}
