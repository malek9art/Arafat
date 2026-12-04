-- =============================================================
-- آراء العملاء: يرسلها أي زائر من الصفحة الرئيسية، ولا تظهر
-- للعامة إلا بعد موافقة الإدارة (status = 'approved').
-- =============================================================

create table if not exists public.testimonials (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 2 and 80),
  event_type   text check (event_type is null or char_length(event_type) <= 60),
  rating       smallint not null default 5 check (rating between 1 and 5),
  message      text not null check (char_length(message) between 10 and 1200),
  status       text not null default 'pending'
               check (status in ('pending', 'approved', 'rejected')),
  featured     boolean not null default false,
  source       text not null default 'visitor' check (source in ('visitor', 'admin')),
  ip_address   text,
  approved_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists testimonials_status_idx
  on public.testimonials (status, featured desc, created_at desc);

drop trigger if exists set_updated_at on public.testimonials;
create trigger set_updated_at before update on public.testimonials
  for each row execute function public.set_updated_at();

alter table public.testimonials enable row level security;

-- الزوار يقرأون الآراء المعتمدة فقط
drop policy if exists "testimonials_select_public" on public.testimonials;
create policy "testimonials_select_public" on public.testimonials
  for select to anon, authenticated
  using (status = 'approved');

-- الإدارة: كل الصلاحيات
drop policy if exists "testimonials_admin_all" on public.testimonials;
create policy "testimonials_admin_all" on public.testimonials
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- الإرسال العام يتم عبر Server Action بصلاحية الخدمة (مع تحقق + حد للطلبات)،
-- لذلك لا توجد سياسة INSERT للزوار المجهولين.

comment on table public.testimonials is 'آراء العملاء — تُنشر بعد موافقة الإدارة';
