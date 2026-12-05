import "server-only";

import { revalidatePath } from "next/cache";

/**
 * الصفحات العامة مخزّنة مؤقتًا (ISR) لسرعة التحميل، لذا يجب إبطالها بعد أي
 * تعديل من لوحة التحكم حتى يظهر التغيير فورًا للزوار.
 * إبطال التخطيط الجذري يشمل كل الصفحات: الرئيسية، الأعمال، صفحات المشاريع،
 * من أنا، التواصل، وخريطة الموقع.
 */
export function revalidatePublic() {
  revalidatePath("/", "layout");
}
