import Link from "next/link";
import {
  FolderOpen,
  Image,
  MessageSquare,
  Eye,
  FileEdit,
  ArrowUpRight,
} from "lucide-react";

import { Badge, Card } from "@/components/ui/primitives";
import { getDashboardStats, getRecentActivity } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatDateTime } from "@/lib/utils";

export default async function AdminDashboard() {
  await requireAdmin();

  const [stats, activity] = await Promise.all([
    getDashboardStats(),
    getRecentActivity(6),
  ]);

  const cards = [
    {
      label: "إجمالي المشاريع",
      value: stats.totalProjects,
      hint: `منشورة: ${stats.publishedProjects} · مسودات: ${stats.draftProjects}`,
      icon: FolderOpen,
      href: "/admin/projects",
    },
    {
      label: "إجمالي الصور",
      value: stats.totalImages,
      hint: "صور مرفقة بالمشاريع",
      icon: Image,
      href: "/admin/images",
    },
    {
      label: "الرسائل الواردة",
      value: stats.totalMessages,
      hint: `جديدة: ${stats.newMessages}`,
      icon: MessageSquare,
      href: "/admin/messages",
    },
  ];

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-wide">لوحة المعلومات</h1>
        <p className="mt-2 text-sm text-[var(--fg)]/55">
          ملخص سريع لحالة الموقع والمحتوى.
        </p>
      </header>

      {/* الإحصائيات */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.label} href={card.href}>
            <Card className="group h-full p-6 transition hover:border-accent/30">
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-accent/25 text-accent transition group-hover:bg-accent group-hover:text-ink-950">
                  <card.icon className="h-5 w-5" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-[var(--fg)]/30 transition group-hover:text-accent" />
              </div>
              <p className="mt-5 text-4xl font-semibold tracking-tight">
                {card.value}
              </p>
              <p className="mt-1 text-sm font-medium">{card.label}</p>
              <p className="mt-1 text-xs text-[var(--fg)]/45">{card.hint}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* أحدث التعديلات */}
      <Card className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-medium">
            <FileEdit className="h-4 w-4 text-accent" />
            أحدث التعديلات
          </h2>
          <span className="text-xs text-[var(--fg)]/45">أحدث 6 تغييرات</span>
        </div>

        {activity.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--fg)]/45">
            لا توجد تعديلات حديثة بعد.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--fg)]/8">
            {activity.map((item) => (
              <li
                key={`${item.kind}-${item.id}`}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                      item.kind === "project"
                        ? "border border-sky-500/30 text-sky-500"
                        : "border border-accent/30 text-accent"
                    }`}
                  >
                    {item.kind === "project" ? (
                      <FolderOpen className="h-4 w-4" />
                    ) : (
                      <MessageSquare className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-[var(--fg)]/45">
                      {formatDateTime(item.updated_at)}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Badge
                    tone={
                      item.kind === "project"
                        ? item.status === "published"
                          ? "green"
                          : "amber"
                        : item.status === "new"
                          ? "amber"
                          : item.status === "done"
                            ? "green"
                            : "blue"
                    }
                  >
                    {item.kind === "project"
                      ? item.status === "published"
                        ? "منشور"
                        : "مسودة"
                      : item.status === "new"
                        ? "جديدة"
                        : item.status === "following"
                          ? "قيد المتابعة"
                          : "مكتملة"}
                  </Badge>
                  {item.kind === "project" ? (
                    <Link
                      href={`/admin/projects/${item.id}`}
                      className="text-sm text-accent transition hover:text-accent-dark"
                    >
                      <Eye className="inline h-4 w-4" />
                    </Link>
                  ) : (
                    <Link
                      href={`/admin/messages/${item.id}`}
                      className="text-sm text-accent transition hover:text-accent-dark"
                    >
                      <Eye className="inline h-4 w-4" />
                    </Link>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
