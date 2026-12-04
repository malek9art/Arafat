"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type RevealVariant = "up" | "down" | "left" | "right" | "scale" | "blur";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * كشف ظهور العناصر عند التمرير بحركات احترافية خفيفة.
 *
 * متانة الوصولية/SEO:
 * - المخرجات من الخادم تبقى ظاهرة (opacity:1) افتراضيًا، فإن تعطّل JavaScript
 *   تبقى المحتويات مقروءة للزوّار ومحركات البحث.
 * - يُطبّق الإخفاء الأولي فقط بعد تحميل JS وقبل الرسم (useLayoutEffect)،
 *   لتفادي أي وميض، وذلك فقط عند السماح بالحركة.
 * - يلتزم بإعدادات تقليل الحركة (prefers-reduced-motion): يظهر العنصر مباشرة.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Tag = "div",
  variant = "up",
  once = true,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: React.ElementType;
  variant?: RevealVariant;
  once?: boolean;
}) {
  const ref = React.useRef<HTMLElement | null>(null);
  const [visible, setVisible] = React.useState(false);
  const [armed, setArmed] = React.useState(false);
  const reduced = React.useRef(false);

  // تفعيل الحالة + كشف تفضيل تقليل الحركة قبل الرسم (دون وميض)
  useIsoLayoutEffect(() => {
    reduced.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setArmed(true);
  }, []);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced.current) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [once]);

  const transform = {
    up: "translateY(28px)",
    down: "translateY(-28px)",
    left: "translateX(28px)",
    right: "translateX(-28px)",
    scale: "scale(0.96)",
    blur: "translateY(16px) blur(8px)",
  }[variant];

  // مخفي فقط عند تفعيل JS والسماح بالحركة وعدم الظهور بعد
  const hidden = armed && !visible && !reduced.current;

  return (
    <Tag
      ref={ref as never}
      className={cn(
        "transition-all duration-700 ease-out will-change-transform",
        hidden ? "opacity-0" : "opacity-100",
        className
      )}
      style={
        hidden
          ? { transform, transitionDelay: `${delay}ms` }
          : { transitionDelay: `${delay}ms` }
      }
    >
      {children}
    </Tag>
  );
}
