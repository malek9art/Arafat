import Link from "next/link";

import { Button } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 text-center">
      <p className="text-7xl font-semibold tracking-tight text-accent">404</p>
      <h1 className="mt-6 text-2xl font-medium tracking-wide">
        الصفحة غير موجودة
      </h1>
      <p className="mt-3 max-w-md text-[var(--fg)]/55">
        الرابط الذي تحاول الوصول إليه غير موجود أو تم نقله. عد إلى الصفحة
        الرئيسية لاستكمال التصفح.
      </p>
      <Link href="/" className="mt-8">
        <Button size="lg" variant="gold">
          العودة إلى الرئيسية
        </Button>
      </Link>
    </div>
  );
}
