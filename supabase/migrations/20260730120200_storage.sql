-- ════════════════════════════════════════════════════════════════════
-- STORAGE — the `media` bucket
--
-- Separate migration on purpose. `storage.objects` is owned by
-- `supabase_storage_admin`, not `postgres`, so policy creation here can
-- fail on permissions in a way the application schema never will.
-- Keeping it isolated means such a failure is obvious and recoverable
-- (create the four policies in Dashboard → Storage → Policies) instead
-- of rolling back every table.
--
-- Idempotent: safe to re-run.
-- ════════════════════════════════════════════════════════════════════

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true, -- public reads; writes are still policy-gated below
  8388608, -- 8 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media public read" on storage.objects;
drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;

-- Anyone may read: these are public marketing assets served by next/image.
create policy "media public read"
  on storage.objects for select
  using (bucket_id = 'media');

-- Only signed-in admins may write. `public.is_admin()` is the same
-- SECURITY DEFINER check the content tables use.
create policy "media admin insert"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'media' and public.is_admin());

create policy "media admin update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'media' and public.is_admin())
  with check (bucket_id = 'media' and public.is_admin());

create policy "media admin delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'media' and public.is_admin());
