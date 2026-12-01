import type { Metadata } from "next";

import { MessageList } from "@/components/admin/MessageList";
import { SectionLabel } from "@/components/ui/primitives";
import { getMessages } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "الرسائل",
};

export default async function AdminMessagesPage() {
  await requireAdmin();
  const messages = await getMessages();

  return (
    <div className="space-y-8">
      <header>
        <SectionLabel>الإدارة</SectionLabel>
        <h1 className="text-3xl font-semibold tracking-wide">الرسائل</h1>
        <p className="mt-2 text-sm text-[var(--fg)]/55">
          رسائل العملاء الواردة من نموذج التواصل — اقرأها وغيّر حالتها.
        </p>
      </header>

      <MessageList messages={messages} />
    </div>
  );
}
