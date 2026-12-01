"use client";

import * as React from "react";
import { Share2, Copy, Check, Link2 } from "lucide-react";

import { Button } from "@/components/ui/primitives";

export function ShareButton({
  title,
  className,
  variant = "outline",
  size = "sm",
}: {
  title: string;
  className?: string;
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md";
}) {
  const [state, setState] = React.useState<"idle" | "copied">("idle");

  const share = async () => {
    const shareData = { title };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      /* يُلغى المستخدم */
    }
    try {
      await navigator.clipboard.writeText(window.location.href);
      setState("copied");
      setTimeout(() => setState("idle"), 2000);
    } catch {
      /* */
    }
  };

  return (
    <Button
      type="button"
      onClick={share}
      variant={variant}
      size={size}
      className={className}
    >
      {state === "copied" ? (
        <Check className="h-4 w-4" />
      ) : (
        <Share2 className="h-4 w-4" />
      )}
      {state === "copied" ? "تم النسخ" : "مشاركة"}
    </Button>
  );
}

export function CopyLinkButton({
  url,
  className,
}: {
  url: string;
  className?: string;
}) {
  const [state, setState] = React.useState<"idle" | "copied">("idle");

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setState("copied");
          setTimeout(() => setState("idle"), 2000);
        } catch {
          /* */
        }
      }}
      className={className}
    >
      {state === "copied" ? (
        <Check className="h-4 w-4" />
      ) : (
        <Link2 className="h-4 w-4" />
      )}
      <span className="ms-2 text-sm">
        {state === "copied" ? "تم نسخ الرابط" : "نسخ الرابط"}
      </span>
    </button>
  );
}
