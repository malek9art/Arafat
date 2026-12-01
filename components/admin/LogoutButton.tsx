"use client";

import * as React from "react";
import { LogOut } from "lucide-react";

import { logoutAction } from "@/lib/actions/messages";
import { cn } from "@/lib/utils";

export function LogoutButton({
  variant = "default",
}: {
  variant?: "default" | "sidebar";
}) {
  const [pending, setPending] = React.useState(false);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await logoutAction();
      }}
      className={cn(
        "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm transition disabled:opacity-50",
        variant === "sidebar"
          ? "text-white/55 transition-colors hover:bg-red-500/15 hover:text-red-400"
          : "border border-fg/15 text-fg/70 transition hover:border-red-500/40 hover:text-red-600 dark:text-white/70"
      )}
    >
      <LogOut className="h-4 w-4" />
      تسجيل الخروج
    </button>
  );
}
