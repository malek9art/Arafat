-- 006: البريد الإلكتروني اختياري في طلبات الحجز
-- كثير من العملاء يفضّلون التواصل بالجوال/واتساب؛ رقم الجوال هو الحقل المطلوب الآن.
alter table public.contact_messages alter column email drop not null;

-- فهرس لترتيب الرسائل في لوحة التحكم
create index if not exists contact_messages_created_idx
  on public.contact_messages (created_at desc);

-- فهرس لعرض صور المشروع بالترتيب
create index if not exists images_project_order_idx
  on public.images (project_id, sort_order);
