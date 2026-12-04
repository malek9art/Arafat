-- =============================================================
-- إضافة حقول الحجز إلى جدول الرسائل (تاريخ المناسبة + الموقع)
-- يتوافق مع النموذج العام: الاسم، رقم التواصل، نوع المناسبة،
-- التاريخ، الموقع، والرسالة.
-- =============================================================

alter table if exists public.contact_messages
  add column if not exists event_date date,
  add column if not exists event_location text;

comment on column public.contact_messages.event_date is 'تاريخ المناسبة المطلوب تصويرها';
comment on column public.contact_messages.event_location is 'موقع / مدينة المناسبة';
