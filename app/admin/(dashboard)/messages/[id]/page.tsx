import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

import { MessageDetail } from "@/components/admin/MessageDetail";
import { Badge } from "@/components/ui/primitives";
import { getMessageById } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "تفاصيل رسالة",
};

const statusLabel: Record<string, string> = {
  new: "جديدة",
  following: "قيد المتابعة",
  done: "مكتملة",
};

export default async function MessageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const message = await getMessageById(id);
  if (!message) notFound();

  return (
    <div className="space-y-8">
      <header>
        <Link
          href="/admin/messages"
          className="mb-6 inline-flex items-center gap-1.5 text-sm text-[var(--fg)]/55 transition hover:text-accent"
        >
          <ArrowRight className="h-4 w-4" />
          رجوع إلى الرسائل
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-wide">
              {message.name}
            </h1>
            <p className="mt-1 text-sm text-[var(--fg)]/55">{message.email}</p>
          </div>
          <Badge
            tone={
              message.status === "new"
                ? "amber"
                : message.status === "following"
                  ? "blue"
                  : "green"
            }
          >
            {statusLabel[message.status]}
          </Badge>
        </div>
      </header>

      <MessageDetail message={message} />
    </div>
  );
}
