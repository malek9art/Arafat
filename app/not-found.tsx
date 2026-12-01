import Link from "next/link";

import { Button } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-7xl font-semibold tracking-tight text-accent sm:text-8xl">
        404
      </p>
      <h1 className="mt-8 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
        الصفحة غير موجودة
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed tracking-normal text-fg/55 sm:text-base">
        الرابط الذي تحاول الوصول إليه غير موجود أو تم نقله. عد إلى الصفحة الرئيسية
        لاستكمال التصفح.
      </p>
      <Link href="/" className="mt-10">
        <Button size="lg" variant="gold">
          العودة إلى الرئيسية
        </Button>
      </Link>
    </div>
  );
}
