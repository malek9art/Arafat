import Link from "next/link";
import {
  FolderOpen,
  Image,
  MessageSquare,
  Eye,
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
    <div className="mx-auto max-w-4xl space-y-12">
      {/* الترويجة */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
            لوحة المعلومات
          </p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
            مرحباً
          </h1>
          <p className="mt-2 text-sm text-fg/55">
            ملخص سريع لحالة الموقع والمحتوى.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3 text-sm font-medium text-bg transition hover:opacity-90"
        >
          مشروع جديد
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </header>

      {/* الإحصائيات */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link key={card.label} href={card.href}>
            <Card className="group h-full p-6 transition-all duration-300 hover:border-accent/30">
              <div className="flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-fg/12 text-accent transition-colors group-hover:border-accent/30">
                  <card.icon className="h-5 w-5" />
                </span>
                <ArrowUpRight className="h-4 w-4 text-fg/25 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-accent" />
              </div>
              <p className="mt-5 font-display text-4xl font-semibold tracking-tight text-fg">
                {card.value}
              </p>
              <p className="mt-1 text-sm font-medium text-fg/80">
                {card.label}
              </p>
              <p className="mt-1 text-xs text-fg/45">{card.hint}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* أحدث التعديلات */}
      <Card className="p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold tracking-tight">
            أحدث التعديلات
          </h2>
          <span className="text-xs text-fg/40">أحدث 6 تغييرات</span>
        </div>

        {activity.length === 0 ? (
          <p className="py-10 text-center text-sm text-fg/45">
            لا توجد تعديلات حديثة بعد.
          </p>
        ) : (
          <ul className="divide-y divide-fg/10">
            {activity.map((item) => (
              <li
                key={`${item.kind}-${item.id}`}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${{
                      project: "border-sky-500/25 text-sky-500",
                      message: "border-accent/25 text-accent",
                    }[item.kind]}`}
                  >
                    {item.kind === "project" ? (
                      <FolderOpen className="h-4 w-4" />
                    ) : (
                      <MessageSquare className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-fg">{item.title}</p>
                    <p className="text-xs text-fg/40">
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
