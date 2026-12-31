-- =============================================================================
-- Yuliana Portfolio — Initial Supabase Schema, RLS Policies, RPC & Storage
-- Jalankan di Supabase SQL Editor atau via Supabase CLI (`supabase db push`)
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Daftar Admin (email yang diizinkan mengakses dashboard /admin)
create table if not exists public.admin_users (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Helper function: cek apakah user login saat ini adalah admin terdaftar
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select (
    auth.uid() is not null
    and exists (
      select 1
      from public.admin_users
      where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
  );
$$;

-- Trigger helper untuk updated_at otomatis
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Pengaturan situs (CV URL, status magang, tautan sosial)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Admin can manage site settings"
  on public.site_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- 3. Proyek Unggulan
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  tag text not null,
  tag_color text not null default '#b23a2e',
  title text not null,
  description text not null,
  terminal_lines jsonb,
  stack text[] not null default '{}',
  links jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create policy "Public can read published projects"
  on public.projects for select
  using (is_published = true or public.is_admin());

create policy "Admin can manage projects"
  on public.projects for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. Jurnal Mandiri
create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  topic text not null check (topic in ('net', 'cloud', 'linux', 'sec', 'db')),
  topic_label text not null,
  date_label text not null,
  title text not null,
  summary text not null,
  body text not null,
  views_count integer not null default 0,
  likes_count integer not null default 0,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.journal_entries enable row level security;

drop trigger if exists trg_journal_entries_updated_at on public.journal_entries;
create trigger trg_journal_entries_updated_at
  before update on public.journal_entries
  for each row execute function public.set_updated_at();

create policy "Public can read published journal entries"
  on public.journal_entries for select
  using (is_published = true or public.is_admin());

create policy "Admin can manage journal entries"
  on public.journal_entries for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. Komentar Jurnal
create table if not exists public.journal_comments (
  id uuid primary key default gen_random_uuid(),
  entry_id uuid not null references public.journal_entries(id) on delete cascade,
  author_name text not null check (char_length(trim(author_name)) between 2 and 80),
  content text not null check (char_length(trim(content)) between 2 and 1000),
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_journal_comments_entry_id on public.journal_comments(entry_id, created_at desc);

alter table public.journal_comments enable row level security;

create policy "Public can read approved journal comments"
  on public.journal_comments for select
  using (is_approved = true or public.is_admin());

create policy "Public can post journal comments"
  on public.journal_comments for insert
  with check (
    is_approved = true
    and exists (
      select 1 from public.journal_entries je
      where je.id = entry_id and je.is_published = true
    )
  );

create policy "Admin can manage journal comments"
  on public.journal_comments for all
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Galeri Polaroid
create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('proyek', 'sertifikat', 'kegiatan')),
  title text not null,
  caption text not null,
  cat_label text not null,
  description text not null,
  image_url text,
  svg_key text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.gallery_items enable row level security;

create policy "Public can read published gallery items"
  on public.gallery_items for select
  using (is_published = true or public.is_admin());

create policy "Admin can manage gallery items"
  on public.gallery_items for all
  using (public.is_admin())
  with check (public.is_admin());

-- 7. Pengalaman & Sertifikat
create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  period text not null,
  title text not null,
  description text not null,
  badge_key text,
  badge_label text,
  badge_period text,
  badge_color text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.experiences enable row level security;

create policy "Public can read published experiences"
  on public.experiences for select
  using (is_published = true or public.is_admin());

create policy "Admin can manage experiences"
  on public.experiences for all
  using (public.is_admin())
  with check (public.is_admin());

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  status text not null check (status in ('done', 'doing')),
  title text not null,
  issuer text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.certificates enable row level security;

create policy "Public can read published certificates"
  on public.certificates for select
  using (is_published = true or public.is_admin());

create policy "Admin can manage certificates"
  on public.certificates for all
  using (public.is_admin())
  with check (public.is_admin());

-- 8. Pesan Kontak / Rekruter (insert publik, baca khusus admin)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  email text not null check (char_length(trim(email)) between 5 and 200),
  organization text,
  subject text not null default 'Peluang Magang / Kolaborasi',
  message text not null check (char_length(trim(message)) between 5 and 3000),
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

create policy "Public can send contact messages"
  on public.contact_messages for insert
  with check (true);

create policy "Admin can read contact messages"
  on public.contact_messages for select
  using (public.is_admin());

create policy "Admin can update contact messages"
  on public.contact_messages for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin can delete contact messages"
  on public.contact_messages for delete
  using (public.is_admin());

-- 9. Buku Tamu (Sticky Notes Pengunjung)
create table if not exists public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 80),
  role_or_org text,
  message text not null check (char_length(trim(message)) between 2 and 400),
  sticker_color text not null default 'yellow' check (sticker_color in ('yellow', 'pink', 'green', 'blue')),
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_guestbook_created_at on public.guestbook_entries(created_at desc);

alter table public.guestbook_entries enable row level security;

create policy "Public can read approved guestbook entries"
  on public.guestbook_entries for select
  using (is_approved = true or public.is_admin());

create policy "Public can post guestbook entries"
  on public.guestbook_entries for insert
  with check (is_approved = true);

create policy "Admin can manage guestbook entries"
  on public.guestbook_entries for all
  using (public.is_admin())
  with check (public.is_admin());

-- 10. RPC aman untuk counter views & likes jurnal
create or replace function public.increment_journal_view(target_entry_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count integer;
begin
  update public.journal_entries
  set views_count = views_count + 1
  where id = target_entry_id and is_published = true
  returning views_count into new_count;

  return coalesce(new_count, 0);
end;
$$;

create or replace function public.increment_journal_like(target_entry_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_count integer;
begin
  update public.journal_entries
  set likes_count = likes_count + 1
  where id = target_entry_id and is_published = true
  returning likes_count into new_count;

  return coalesce(new_count, 0);
end;
$$;

grant execute on function public.increment_journal_view(uuid) to anon, authenticated;
grant execute on function public.increment_journal_like(uuid) to anon, authenticated;

-- 11. Supabase Storage Bucket untuk aset portofolio (CV PDF & gambar galeri)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-assets',
  'portfolio-assets',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'application/pdf']
)
on conflict (id) do nothing;

create policy "Public can view portfolio assets"
  on storage.objects for select
  using (bucket_id = 'portfolio-assets');

create policy "Admin can upload portfolio assets"
  on storage.objects for insert
  with check (bucket_id = 'portfolio-assets' and public.is_admin());

create policy "Admin can update portfolio assets"
  on storage.objects for update
  using (bucket_id = 'portfolio-assets' and public.is_admin())
  with check (bucket_id = 'portfolio-assets' and public.is_admin());

create policy "Admin can delete portfolio assets"
  on storage.objects for delete
  using (bucket_id = 'portfolio-assets' and public.is_admin());
