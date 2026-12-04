-- =============================================================
-- موقع المصور عرفات المقرعي — قاعدة البيانات الكاملة
-- Supabase PostgreSQL — جدول الجداول، العلاقات، والقيود الأمنية (RLS)
-- =============================================================

-- ---------------------------------------------------------------
-- 1. profiles : بيانات المصور وإعدادات الموقع
-- ---------------------------------------------------------------
create table if not exists public.profiles (
  id                 uuid primary key default gen_random_uuid(),
  -- بيانات الهوية
  full_name          text not null default 'عرفات المقرعي',
  professional_title text not null default 'مصور فوتوغرافي',
  tagline            text,
  intro_home         text,
  bio                text,
  philosophy         text,
  services           text[] not null default '{}',
  experience         text[] not null default '{}',
  portrait_path      text,
  -- بيانات التواصل
  contact_email      text,
  contact_phone      text,
  whatsapp_url       text,
  -- إعدادات الصفحة الرئيسية
  hero_title         text,
  hero_subtitle      text,
  hero_images        text[] not null default '{}',
  -- التحكم
  role               text not null default 'admin' check (role in ('admin')),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 2. categories : تصنيفات الأعمال
-- ---------------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- 3. projects : المشاريع الفوتوغرافية
-- ---------------------------------------------------------------
create table if not exists public.projects (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  slug           text not null unique,
  description    text,
  category_id    uuid references public.categories(id) on delete set null,
  cover_image_path text,
  project_date   date,
  status         text not null default 'draft' check (status in ('published', 'draft')),
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists projects_status_idx on public.projects(status);
create index if not exists projects_category_idx on public.projects(category_id);
create index if not exists projects_order_idx on public.projects(sort_order, created_at);

-- ---------------------------------------------------------------
-- 4. images : الصور المرتبطة بالمشاريع
-- ---------------------------------------------------------------
create table if not exists public.images (
  id            uuid primary key default gen_random_uuid(),
  project_id    uuid not null references public.projects(id) on delete cascade,
  storage_path  text not null unique,
  original_name text,
  title         text,
  description   text,
  alt_text      text,
  width         integer,
  height        integer,
  sort_order    integer not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists images_project_idx on public.images(project_id, sort_order);

-- ---------------------------------------------------------------
-- 5. contact_messages : رسائل العملاء
-- ---------------------------------------------------------------
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  email      text not null,
  phone      text,
  service_type text,
  message    text not null,
  status     text not null default 'new' check (status in ('new', 'following', 'done')),
  ip_address text,
  user_agent text,
  honeypot   text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contact_messages_status_idx on public.contact_messages(status, created_at);

-- ---------------------------------------------------------------
-- 6. social_links : روابط التواصل الاجتماعي
-- ---------------------------------------------------------------
create table if not exists public.social_links (
  id         uuid primary key default gen_random_uuid(),
  platform   text not null,
  url        text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_updated_at on public.profiles;
create trigger set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at on public.categories;
create trigger set_updated_at before update on public.categories
  for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at on public.projects;
create trigger set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at on public.images;
create trigger set_updated_at before update on public.images
  for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at on public.contact_messages;
create trigger set_updated_at before update on public.contact_messages
  for each row execute function public.set_updated_at();
drop trigger if exists set_updated_at on public.social_links;
create trigger set_updated_at before update on public.social_links
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------
-- Row Level Security — تفعيل على جميع الجداول
-- ---------------------------------------------------------------
alter table public.profiles          enable row level security;
alter table public.categories       enable row level security;
alter table public.projects         enable row level security;
alter table public.images           enable row level security;
alter table public.contact_messages enable row level security;
alter table public.social_links     enable row level security;

-- سكريبتات RLS
-- الزوار: يقرأون المحتوى المنشور فقط. الإدارة: المصور المخول فقط.
-- security definer: يتجاوز RLS داخل الدالة لتفادي التكرار اللانهائي
-- (سياسة profiles تستدعي is_admin التي تقرأ profiles).
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where public.profiles.id = auth.uid()
    and public.profiles.role = 'admin'
  )
$$;

-- profiles : المصور المخول فقط
drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin" on public.profiles
  for select to authenticated
  using (public.is_admin());
drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin" on public.profiles
  for insert to authenticated
  with check (public.is_admin());
drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin" on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- categories : قراءة عامة، كتابة للإدارة
drop policy if exists "categories_select_public" on public.categories;
create policy "categories_select_public" on public.categories
  for select to anon, authenticated
  using (true);
drop policy if exists "categories_admin" on public.categories;
create policy "categories_admin" on public.categories
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- projects : القراءة للمحتوى المنشور، الكتابة للإدارة
drop policy if exists "projects_select_published" on public.projects;
create policy "projects_select_published" on public.projects
  for select to anon, authenticated
  using (public.projects.status = 'published');
drop policy if exists "projects_admin" on public.projects;
create policy "projects_admin" on public.projects
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- images : القراءة عندما يكون المشروع منشورًا، الكتابة للإدارة
drop policy if exists "images_select_published" on public.images;
create policy "images_select_published" on public.images
  for select to anon, authenticated
  using (
    public.images.project_id in (
      select id from public.projects where status = 'published'
    )
  );
drop policy if exists "images_admin" on public.images;
create policy "images_admin" on public.images
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- contact_messages : كتابة للجميع (النموذج)، قراءة وتعديل للإدارة
drop policy if exists "contact_messages_insert" on public.contact_messages;
create policy "contact_messages_insert" on public.contact_messages
  for insert to anon, authenticated
  with check (
    length(coalesce(public.contact_messages.message, '')) > 0
    and coalesce(public.contact_messages.honeypot, '') = ''
  );
drop policy if exists "contact_messages_select_admin" on public.contact_messages;
create policy "contact_messages_select_admin" on public.contact_messages
  for select to authenticated
  using (public.is_admin());
drop policy if exists "contact_messages_update_admin" on public.contact_messages;
create policy "contact_messages_update_admin" on public.contact_messages
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());
drop policy if exists "contact_messages_delete_admin" on public.contact_messages;
create policy "contact_messages_delete_admin" on public.contact_messages
  for delete to authenticated
  using (public.is_admin());

-- social_links : قراءة عامة، كتابة للإدارة
drop policy if exists "social_links_select_public" on public.social_links;
create policy "social_links_select_public" on public.social_links
  for select to anon, authenticated
  using (true);
drop policy if exists "social_links_admin" on public.social_links;
create policy "social_links_admin" on public.social_links
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());
