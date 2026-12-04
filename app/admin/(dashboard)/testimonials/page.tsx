import type { Metadata } from "next";

import { TestimonialsManager } from "@/components/admin/TestimonialsManager";
import { getTestimonialsForAdmin } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "آراء العملاء",
};

export default async function AdminTestimonialsPage() {
  await requireAdmin();
  const items = await getTestimonialsForAdmin();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <header>
        <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
          الإدارة
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg">
          آراء العملاء
        </h1>
        <p className="mt-2 text-sm text-fg/55">
          يرسل الزوار آراءهم من الصفحة الرئيسية، ولا يظهر أي رأي في الموقع إلا بعد
          موافقتك.
        </p>
      </header>

      <TestimonialsManager items={items} />
    </div>
  );
}
