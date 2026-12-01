-- =============================================================
-- مستودع الصور (Supabase Storage bucket "images")
-- يجب إنشاء الباكت عبر الواجهة أو عبر السكربت المرفق،
-- ثم تطبيق سياسات الوصول التالية.
-- =============================================================

-- الباكت: images
-- سياسة القراءة عامة للمحتوى المنشور (توليد الروابط عبر Transforms)
create policy "images_bucket_select_public"
  on storage.objects
  for select
  to anon, authenticated
  using (
    bucket_id = 'images'
  );

-- الكتابة (رفع/تعديل/حذف) للإدارة فقط
create policy "images_bucket_insert_admin"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'images'
    and public.is_admin()
  );

create policy "images_bucket_update_admin"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'images'
    and public.is_admin()
  )
  with check (
    bucket_id = 'images'
    and public.is_admin()
  );

create policy "images_bucket_delete_admin"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'images'
    and public.is_admin()
  );

-- ملاحظة: تعديل السياسات على storage.objects يتطلب تفعيل RLS على
-- table storage.objects في Supabase (متاح عبر SQL Editor مباشرة).
