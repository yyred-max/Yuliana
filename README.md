# Yuliana — Portfolio (Next.js + Supabase)

Website portofolio pribadi Yuliana, mahasiswa Informatika UISI yang menargetkan peran **Junior DevOps / Cloud Engineer**, dengan desain buku catatan (*notebook*) dan backend **Supabase** (PostgreSQL + RLS, Auth, Storage) + **Next.js App Router**.

## Fitur Utama

- **Portofolio Notebook Interaktif**: Sapaan diketik, stabilo animasi, badge pengalaman yang bisa diklik, sketsa meja kerja (parallax), mode gelap/terang, proyek unggulan (dengan terminal box), pengalaman, skill, sertifikat, dan galeri polaroid + lightbox.
- **Form Kontak Rekruter (`/api/contact`)**: Menyimpan pesan langsung ke tabel `public.contact_messages` di Supabase (dilindungi RLS sehingga hanya admin yang bisa membaca).
- **Buku Tamu Sticky Notes (`/api/guestbook`)**: Pengunjung bisa menempelkan catatan warna-warni ke tabel `public.guestbook_entries`.
- **Jurnal Mandiri Interaktif (`/api/journal/[id]/react` & `/comments`)**: Penghitung pembaca (`views_count`) & tombol apresiasi (`likes_count`) lewat RPC aman `SECURITY DEFINER`, serta komentar pembaca di setiap artikel.
- **CMS & Inbox Admin (`/login` → `/admin`)**: Login dengan **Supabase Auth** untuk mengelola pesan masuk, menulis/menerbitkan jurnal, menambah proyek, mengunggah foto galeri & CV PDF ke **Supabase Storage** (`portfolio-assets`), serta moderasi buku tamu dan komentar.
- **Mode Preview Lokal**: Jika `.env.local` belum diisi, halaman utama tetap berjalan menggunakan data fallback dari `src/lib/default-data.ts`.

## Struktur Proyek

```text
├── public/
│   ├── cv-yuliana.pdf              # CV PDF yang diekstrak dari index.html awal
│   └── images/desk-sketch.webp     # Ilustrasi sketsa meja kerja
├── supabase/
│   ├── migrations/0001_initial_schema.sql  # Tabel, RLS, RPC, dan bucket Storage
│   └── seed.sql                    # Data awal portofolio & email admin
├── src/
│   ├── app/
│   │   ├── api/                    # Route handlers Next.js (health, contact, guestbook, journal, admin)
│   │   ├── admin/page.tsx          # Dashboard CMS & Inbox (dilindungi Supabase Auth)
│   │   ├── login/page.tsx          # Halaman login admin
│   │   ├── globals.css             # Styling notebook & dark mode
│   │   └── page.tsx                # Halaman utama portofolio (SSR + Supabase)
│   ├── components/
│   │   ├── AdminDashboard.tsx
│   │   ├── GalleryArtwork.tsx
│   │   ├── PortfolioApp.tsx
│   │   └── RichText.tsx
│   └── lib/
│       ├── auth.ts
│       ├── default-data.ts
│       ├── portfolio-data.ts
│       └── supabase/               # Client, Server, dan Admin helpers
└── index.html                      # Versi statis awal (dipertahankan sebagai arsip)
```

## Cara Setup Supabase & Menjalankan Lokal

### 1. Instal dependensi & salin environment variable

```bash
npm install
cp .env.example .env.local
```

### 2. Buat project Supabase

1. Masuk ke [Supabase Dashboard](https://supabase.com/dashboard) dan buat project baru.
2. Buka **Project Settings → API**, lalu salin `Project URL` dan `anon public key` ke `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   ADMIN_EMAIL=email-admin-anda@domain.com
   ```
3. Buka **SQL Editor** di Supabase Dashboard:
   - Jalankan isi file `supabase/migrations/0001_initial_schema.sql` untuk membuat seluruh tabel, kebijakan Row Level Security (RLS), fungsi RPC counter, dan bucket Storage `portfolio-assets`.
   - Edit email di `supabase/seed.sql` agar sesuai dengan email admin Anda (`public.admin_users`), lalu jalankan di SQL Editor untuk mengisi data awal.
4. Buka **Authentication → Users → Add User** di Supabase Dashboard dan buat akun email + password dengan email yang sama.

### 3. Jalankan server development

```bash
npm run dev
```

Lalu buka:
- Portofolio: `http://localhost:3000`
- Login Admin: `http://localhost:3000/login`
- Healthcheck Backend: `http://localhost:3000/api/health`

## Deployment

Karena kini memakai backend Next.js API Routes dan SSR untuk Supabase Auth:
- **Vercel / Netlify / Cloudflare**: Push repo ke GitHub, hubungkan ke Vercel, lalu masukkan environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `ADMIN_EMAIL`) di Project Settings.
- **Docker / AWS EC2**: Jalankan `npm run build` lalu `npm run start` di balik reverse proxy (Nginx / Caddy).
