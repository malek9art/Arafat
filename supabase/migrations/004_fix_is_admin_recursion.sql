-- إصلاح: "stack depth limit exceeded" عند قراءة profiles بجلسة مستخدم.
-- السبب: سياسة SELECT على profiles تستدعي is_admin()، والدالة تقرأ profiles
-- فتُطبَّق السياسة مجددًا ← تكرار لا نهائي. فشل ذلك جعل تسجيل الدخول يرفض
-- المدير برسالة «لا يملك صلاحية».
-- الحل: جعل الدالة security definer (تتجاوز RLS داخليًا) + سياسة قراءة ذاتية.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- كل مستخدم مسجّل يقرأ ملفه الشخصي فقط (احتياط إضافي لفحص الدور)
drop policy if exists "profiles_select_self" on public.profiles;
create policy "profiles_select_self" on public.profiles
  for select to authenticated
  using (id = auth.uid());
