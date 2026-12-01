"use client";

import * as React from "react";
import { LogOut } from "lucide-react";

import { logoutAction } from "@/lib/actions/messages";

export function LogoutButton() {
  const [pending, setPending] = React.useState(false);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await logoutAction();
      }}
      className="inline-flex items-center gap-2 rounded-full border border-[var(--fg)]/15 px-4 py-2 text-sm text-[var(--fg)]/70 transition hover:border-red-500/40 hover:text-red-600 disabled:opacity-50"
    >
      <LogOut className="h-4 w-4" />
      تسجيل الخروج
    </button>
  );
}
