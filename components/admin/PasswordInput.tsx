"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";

import { cn } from "@/lib/utils";

/** حقل كلمة مرور مع زر إظهار/إخفاء يمكن الوصول إليه بلوحة المفاتيح */
export function PasswordInput({
  className,
  toggleClassName,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  /** لون زر الإظهار — يُضبط صراحة ليبقى ظاهرًا على الخلفيات الداكنة والفاتحة */
  toggleClassName?: string;
}) {
  const [visible, setVisible] = React.useState(false);
  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? "text" : "password"}
        dir="ltr"
        className={cn("input-base pl-12 text-left", className)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        aria-pressed={visible}
        title={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        className={cn(
          "absolute inset-y-0 left-0 flex w-12 items-center justify-center rounded-l-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
          toggleClassName ?? "text-fg/55 hover:text-fg"
        )}
      >
        {visible ? <EyeOff className="h-[18px] w-[18px]" aria-hidden /> : <Eye className="h-[18px] w-[18px]" aria-hidden />}
      </button>
    </div>
  );
}
