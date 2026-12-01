import * as React from "react";

import { cn } from "@/lib/utils";

/* ------------------------- Button ------------------------- */
type ButtonVariant = "primary" | "outline" | "ghost" | "danger" | "gold";
type ButtonSize = "sm" | "md" | "lg";

const buttonStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--fg)] text-[var(--bg)] hover:opacity-90 border border-transparent",
  gold: "bg-accent text-ink-950 hover:bg-accent-light border border-transparent",
  outline:
    "border border-[var(--fg)]/30 text-[var(--fg)] hover:border-[var(--fg)]/70 bg-transparent",
  ghost: "text-[var(--fg)] hover:bg-[var(--fg)]/5 bg-transparent border border-transparent",
  danger:
    "bg-transparent text-red-600 border border-red-500/40 hover:border-red-500 hover:bg-red-500/5",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-base",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] disabled:opacity-50 disabled:pointer-events-none",
        buttonStyles[variant],
        buttonSizes[size],
        className
      )}
      {...props}
    />
  );
}

/* ------------------------- Input ------------------------- */
export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn("input-base", className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn("input-base min-h-32 resize-y leading-relaxed", className)}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn("input-base appearance-none pr-9", className)} {...props}>
      {children}
    </select>
  );
}

export function Label({
  className,
  children,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={cn("label-base", className)} {...props}>
      {children}
    </label>
  );
}

/* ------------------------- Badge ------------------------- */
type BadgeTone = "neutral" | "accent" | "green" | "amber" | "red" | "blue";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-[var(--fg)]/8 text-[var(--fg)]/70 border-[var(--fg)]/15",
  accent: "bg-accent/12 text-accent border-accent/30",
  green: "bg-emerald-500/12 text-emerald-600 border-emerald-500/30 dark:text-emerald-400",
  amber: "bg-amber-500/12 text-amber-600 border-amber-500/30 dark:text-amber-400",
  red: "bg-red-500/12 text-red-600 border-red-500/30 dark:text-red-400",
  blue: "bg-sky-500/12 text-sky-600 border-sky-500/30 dark:text-sky-400",
};

export function Badge({
  className,
  tone = "neutral",
  children,
}: {
  className?: string;
  tone?: BadgeTone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-2xs font-medium tracking-wide",
        badgeTones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ------------------------- Card ------------------------- */
export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--fg)]/10 bg-[var(--bg)]/60",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* ------------------------- Spinner ------------------------- */
export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-5 w-5 animate-spin rounded-full border-2 border-[var(--fg)]/20 border-t-accent",
        className
      )}
      role="status"
      aria-label="جارٍ التحميل"
    />
  );
}

/* ------------------------- Section title ------------------------- */
export function SectionLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-4 flex items-center gap-4", className)}>
      <span className="h-px w-8 bg-accent" aria-hidden />
      <span className="text-2xs font-medium uppercase tracking-[0.3em] text-accent">
        {children}
      </span>
    </div>
  );
}

/* ------------------------- Alert ------------------------- */
export function Alert({
  tone = "neutral",
  children,
  className,
}: {
  tone?: "neutral" | "error" | "success";
  children: React.ReactNode;
  className?: string;
}) {
  const tones = {
    neutral: "border-[var(--fg)]/15 text-[var(--fg)]/80",
    error: "border-red-500/40 text-red-600 dark:text-red-400 bg-red-500/5",
    success:
      "border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/5",
  };
  return (
    <div
      className={cn(
        "rounded-xl border px-5 py-4 text-sm leading-relaxed",
        tones[tone],
        className
      )}
    >
      {children}
    </div>
  );
}

/* ------------------------- Empty state ------------------------- */
export function EmptyState({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--fg)]/20 px-6 py-16 text-center">
      <h3 className="text-lg font-medium tracking-wide">{title}</h3>
      {description && (
        <p className="mt-2 max-w-md text-sm text-[var(--fg)]/60">
          {description}
        </p>
      )}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
