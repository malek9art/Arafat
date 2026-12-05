"use client";

import * as React from "react";
import { actionErrorMessage } from "@/lib/client-image";
import Link from "next/link";
import { Trash2, Inbox } from "lucide-react";

import { Badge, EmptyState } from "@/components/ui/primitives";
import { deleteMessage, updateMessageStatus } from "@/lib/actions/messages";
import { cn } from "@/lib/utils";
import type { ContactMessage, MessageStatus } from "@/lib/types";

type Filter = "all" | MessageStatus;

const statusTone: Record<MessageStatus, "amber" | "blue" | "green"> = {
  new: "amber",
  following: "blue",
  done: "green",
};

const statusLabel: Record<MessageStatus, string> = {
  new: "جديدة",
  following: "قيد المتابعة",
  done: "مكتملة",
};

const SERVICE_LABELS: Record<string, string> = {
  events: "فعاليات",
  bts: "كواليس",
  celebrations: "احتفالات",
  conferences: "مؤتمرات",
  other: "أخرى",
};

export function MessageList({
  messages,
}: {
  messages: ContactMessage[];
}) {
  const [filter, setFilter] = React.useState<Filter>("all");
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    return messages.filter((m) => {
      if (filter !== "all" && m.status !== filter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          m.name.toLowerCase().includes(q) ||
          (m.email ?? "").toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [messages, filter, search]);

  const counts = React.useMemo(() => {
    return {
      all: messages.length,
      new: messages.filter((m) => m.status === "new").length,
      following: messages.filter((m) => m.status === "following").length,
      done: messages.filter((m) => m.status === "done").length,
    };
  }, [messages]);

  const handleStatus = async (
    id: string,
    status: MessageStatus
  ) => {
    try {
      await updateMessageStatus(id, status);
    } catch (err) {
      window.alert(actionErrorMessage(err, "تعذّر إتمام العملية. حاول مرة أخرى."));
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("حذف هذه الرسالة؟ لا يمكن التراجع.")) return;
    try {
      await deleteMessage(id);
    } catch (err) {
      window.alert(actionErrorMessage(err, "تعذّر إتمام العملية. حاول مرة أخرى."));
    }
  };

  const filters: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "الكل", count: counts.all },
    { key: "new", label: "جديدة", count: counts.new },
    { key: "following", label: "قيد المتابعة", count: counts.following },
    { key: "done", label: "مكتملة", count: counts.done },
  ];

  return (
    <div className="space-y-6">
      {/* الفلاتر والبحث */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition",
                filter === f.key
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-fg/15 text-fg/65 hover:border-fg/40"
              )}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="بحث في الرسائل..."
          className="input-base max-w-xs"
        />
      </div>

      {/* القائمة */}
      {filtered.length === 0 ? (
        <EmptyState
          title="لا توجد رسائل"
          description="الرسائل الواردة من نموذج التواصل ستظهر هنا."
        />
      ) : (
        <ul className="space-y-3">
          {filtered.map((msg) => (
            <li
              key={msg.id}
              className="rounded-2xl border border-fg/10 bg-bg/50 p-5 transition hover:border-fg/20"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/admin/messages/${msg.id}`}
                      className="font-medium transition hover:text-accent"
                    >
                      {msg.name}
                    </Link>
                    <Badge tone={statusTone[msg.status]}>
                      {statusLabel[msg.status]}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-fg/45">
                    {[msg.phone, msg.email, msg.service_type ? SERVICE_LABELS[msg.service_type] ?? msg.service_type : null, msg.event_date]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id)}
                    aria-label="حذف الرسالة"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-fg/55 transition hover:bg-red-500/10 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-fg/70">
                {msg.message}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className="text-2xs text-fg/40">
                  {new Date(msg.created_at).toLocaleString("ar-SA")}
                </span>
                <div className="flex flex-wrap gap-2">
                  {(["new", "following", "done"] as MessageStatus[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleStatus(msg.id, s)}
                      className={cn(
                        "rounded-full border px-3 py-1 text-2xs transition",
                        msg.status === s
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-fg/15 text-fg/55 hover:border-fg/35"
                      )}
                    >
                      {statusLabel[s]}
                    </button>
                  ))}
                  <Link
                    href={`/admin/messages/${msg.id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-fg/5 px-3 py-1 text-2xs text-fg/70 transition hover:text-accent"
                  >
                    <Inbox className="h-3.5 w-3.5" />
                    تفاصيل
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
