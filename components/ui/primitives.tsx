import * as React from "react";

import { cn } from "@/lib/utils";

/* ------------------------- Button ------------------------- */
type ButtonVariant =
  | "solid"
  | "gold"
  | "outline"
  | "ghost"
  | "danger";
type ButtonSize = "sm" | "md" | "lg";

const buttonStyles: Record<ButtonVariant, string> = {
  solid: "bg-fg text-bg hover:opacity-90 border border-transparent",
  gold: "bg-accent text-on-accent hover:bg-accent-light border border-transparent",
  outline:
    "border border-fg/25 text-fg hover:border-fg/60 hover:bg-fg/[0.03] bg-transparent",
  ghost: "text-fg hover:bg-fg/5 bg-transparent border border-transparent",
  danger:
    "bg-transparent text-red-600 dark:text-red-400 border border-red-500/40 hover:border-red-500 hover:bg-red-500/5",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "px-5 py-2.5 text-sm tracking-wide",
  md: "px-7 py-3.5 text-sm tracking-wide",
  lg: "px-9 py-[1.125rem] text-base tracking-wide",
};

export function Button({
  className,
  variant = "solid",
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
        "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-50",
        buttonStyles[variant],
        buttonSizes[size],
        className
      )}
      {...props}
    />
  );
}

/* ------------------------- Input / Textarea / Select / Label ------------------------- */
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
      className={cn(
        "input-base min-h-32 resize-y leading-relaxed tracking-normal",
        className
      )}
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
  neutral: "bg-fg/8 text-fg/65 border-fg/15",
  accent: "bg-accent/12 text-accent border-accent/30",
  green: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
  amber: "bg-amber-500/12 text-amber-600 dark:text-amber-400 border-amber-500/30",
  red: "bg-red-500/12 text-red-600 dark:text-red-400 border-red-500/30",
  blue: "bg-sky-500/12 text-sky-600 dark:text-sky-400 border-sky-500/30",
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
        "rounded-2xl border border-fg/12 bg-bg/50",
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
        "inline-block h-5 w-5 animate-spin rounded-full border-2 border-fg/15 border-t-accent",
        className
      )}
      role="status"
      aria-label="جارٍ التحميل"
    />
  );
}

/* ------------------------- SectionHeading (تحريري) ------------------------- */
/**
 * عنوان قسم بأسلوب تحريري: رقم/علامة، عبارة صغيرة، ثم العنوان الكبير.
 */
export function SectionHeading({
  index,
  kicker,
  title,
  align = "start",
  className,
  as: Heading = "h2",
}: {
  index?: string | number;
  kicker?: React.ReactNode;
  title: React.ReactNode;
  align?: "start" | "center";
  className?: string;
  /** مستوى العنوان الدلالي (h1 لعنوان الصفحة الرئيسي) */
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6",
        align === "center" && "items-center sm:flex-col sm:items-center",
        className
      )}
    >
      <div
        className={cn(
          "flex items-center gap-4",
          align === "center" && "justify-center"
        )}
      >
        {index !== undefined && (
          <span className="font-display text-sm text-accent">{index}</span>
        )}
        {kicker && (
          <span className="text-2xs font-medium uppercase tracking-widest text-fg/65">
            {kicker}
          </span>
        )}
      </div>
      <Heading className="font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl md:text-[2.75rem]">
        {title}
      </Heading>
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
    neutral: "border-fg/15 text-fg/80 bg-fg/[0.02]",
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

/* ------------------------- EmptyState ------------------------- */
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-fg/18 px-6 py-20 text-center">
      <h3 className="font-display text-xl font-semibold tracking-tight">
        {title}
      </h3>
      {description && (
        <p className="mt-3 max-w-md text-sm leading-relaxed text-fg/65">
          {description}
        </p>
      )}
      {children && <div className="mt-8">{children}</div>}
    </div>
  );
}
