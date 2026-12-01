import type { Metadata } from "next";

import { MessageList } from "@/components/admin/MessageList";
import { getMessages } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "الرسائل",
};

export default async function AdminMessagesPage() {
  await requireAdmin();
  const messages = await getMessages();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header>
        <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
          الإدارة
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg">
          الرسائل
        </h1>
        <p className="mt-2 text-sm text-fg/55">
          رسائل العملاء الواردة من نموذج التواصل — اقرأها وغيّر حالتها.
        </p>
      </header>

      <MessageList messages={messages} />
    </div>
  );
}
