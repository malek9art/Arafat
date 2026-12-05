-- نصوص واجهة الموقع القابلة للتعديل من لوحة التحكم («نصوص الموقع»)
-- الشكل: { "ar": { "about.title": "..." }, "en": { ... } }
-- تُحفظ فقط النصوص التي تختلف عن الافتراضية في الكود.
alter table public.profiles
  add column if not exists site_texts jsonb not null default '{}'::jsonb;
