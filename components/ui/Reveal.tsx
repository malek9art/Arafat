"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type RevealVariant = "up" | "down" | "left" | "right" | "scale" | "blur";

/**
 * كشف ظهور العناصر عند التمرير بحركات احترافية خفيفة.
 * يلتزم بإعدادات تقليل الحركة (prefers-reduced-motion) عبر CSS.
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

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // إذا كان المتصفح يفضل تقليل الحركة، يظهر العنصر مباشرة.
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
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
    up: visible ? "translateY(0)" : "translateY(28px)",
    down: visible ? "translateY(0)" : "translateY(-28px)",
    left: visible ? "translateX(0)" : "translateX(28px)",
    right: visible ? "translateX(0)" : "translateX(-28px)",
    scale: visible ? "scale(1)" : "scale(0.96)",
    blur: visible
      ? "translateY(0) blur(0)"
      : "translateY(16px) blur(8px)",
  }[variant];

  return (
    <Tag
      ref={ref as never}
      className={cn(
        "transition-all duration-700 ease-out will-change-transform",
        visible ? "opacity-100" : "opacity-0",
        className
      )}
      style={{
        transform,
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </Tag>
  );
}
