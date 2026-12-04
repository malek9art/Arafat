import type { Metadata } from "next";
import { cookies } from "next/headers";

import { AccountForms } from "@/components/admin/AccountForms";
import { getAdminUser } from "@/lib/auth";
import { RECOVERY_COOKIE } from "@/lib/auth-constants";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "الحساب والأمان",
};

export default async function AdminAccountPage() {
  const user = await getAdminUser();
  const recovering = (await cookies()).get(RECOVERY_COOKIE)?.value === "1";

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <p className="text-2xs font-medium uppercase tracking-widest text-fg/40">
          الإعدادات
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-fg">
          الحساب والأمان
        </h1>
        <p className="mt-2 text-sm text-fg/55">
          بريد الدخول إلى لوحة التحكم وكلمة المرور.
        </p>
      </header>

      <dl className="grid gap-4 rounded-2xl border border-fg/12 p-6 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-fg/50">بريد الدخول الحالي</dt>
          <dd className="mt-1 break-all text-sm font-medium text-fg" dir="ltr">
            {user.email}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-fg/50">آخر تسجيل دخول</dt>
          <dd className="mt-1 text-sm font-medium text-fg">
            {user.last_sign_in_at ? formatDateTime(user.last_sign_in_at) : "—"}
          </dd>
        </div>
      </dl>

      <AccountForms email={user.email ?? ""} recovering={recovering} />
    </div>
  );
}
