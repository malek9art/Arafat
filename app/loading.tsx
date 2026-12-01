import { Loader2 } from "lucide-react";

/**
 * شاشة تحميل Route-level أنيقة تظهر أثناء جلب البيانات.
 * تصميم بسيط لا يشتت الانتباه ويحافظ على هوية الموقع.
 */
export default function Loading() {
  return (
    <div className="container-luxe flex min-h-[70vh] flex-col items-center justify-center gap-5 py-24">
      <div className="relative">
        <span className="absolute inset-0 animate-ping rounded-full bg-accent/20" />
        <span className="relative flex h-12 w-12 items-center justify-center rounded-full border border-accent/30 bg-bg/60">
          <Loader2 className="h-6 w-6 animate-spin text-accent" />
        </span>
      </div>
      <div className="flex w-full max-w-md flex-col gap-3">
        <div className="skeleton h-4 w-2/3 rounded-full" />
        <div className="skeleton h-3 w-1/2 rounded-full" />
        <div className="mt-4 skeleton h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4">
          <div className="skeleton h-32 w-full rounded-2xl" />
          <div className="skeleton h-32 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
