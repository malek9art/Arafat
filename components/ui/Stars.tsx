"use client";

import * as React from "react";
import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

/** عرض التقييم (للقراءة فقط) */
export function StarsDisplay({
  value,
  className,
  label,
}: {
  value: number;
  className?: string;
  label?: string;
}) {
  return (
    <span
      role="img"
      aria-label={label ?? `${value} من 5`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          className={cn(
            "h-4 w-4",
            n <= value ? "fill-accent text-accent" : "fill-transparent text-fg/25"
          )}
        />
      ))}
    </span>
  );
}

/**
 * إدخال التقييم: أزرار راديو حقيقية (لوحة مفاتيح + قارئ شاشة) بمظهر نجوم.
 */
export function StarRatingInput({
  name = "rating",
  value,
  onChange,
  legend,
  labels,
}: {
  name?: string;
  value: number;
  onChange: (v: number) => void;
  legend: string;
  labels: string[]; // 5 نصوص وصفية
}) {
  const [hover, setHover] = React.useState(0);
  const shown = hover || value;
  return (
    <fieldset>
      <legend className="label-base">{legend}</legend>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              onMouseEnter={() => setHover(n)}
              className="cursor-pointer rounded-md p-0.5 focus-within:ring-2 focus-within:ring-accent"
            >
              <input
                type="radio"
                name={name}
                value={n}
                checked={value === n}
                onChange={() => onChange(n)}
                className="sr-only"
              />
              <span className="sr-only">{labels[n - 1]}</span>
              <Star
                aria-hidden
                className={cn(
                  "h-7 w-7 transition-colors duration-150",
                  n <= shown ? "fill-accent text-accent" : "fill-transparent text-fg/30"
                )}
              />
            </label>
          ))}
        </div>
        <span className="text-sm text-fg/60" aria-hidden>
          {shown ? labels[shown - 1] : ""}
        </span>
      </div>
    </fieldset>
  );
}
