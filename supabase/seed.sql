-- =============================================================================
-- Yuliana Portfolio — Seed Data Awal
-- Jalankan setelah 0001_initial_schema.sql
-- PENTING: Ganti email admin di bawah ini dengan email akun Supabase Auth Anda!
-- =============================================================================

insert into public.admin_users (email)
values ('yuliana@example.com')
on conflict (email) do nothing;

-- Pengaturan Situs
insert into public.site_settings (key, value)
values (
  'profile',
  '{
    "status_text": "Open to internship · Feb–Apr 2027",
    "cv_url": "/cv-yuliana.pdf",
    "sketch_url": "/images/desk-sketch.webp",
    "linkedin_url": "https://www.linkedin.com/in/yuliana-yuliana-3a8aa8328",
    "github_url": "https://github.com/yyred-max"
  }'::jsonb
)
on conflict (key) do update set value = excluded.value;

-- Proyek Unggulan
insert into public.projects (slug, tag, tag_color, title, description, terminal_lines, stack, links, sort_order)
values
(
  'aws-deployment',
  '● Fokus utama · DevOps',
  '#b23a2e',
  'Deployment AWS & Praktikum Cloud',
  'Portofolio praktikum cloud-ku: menjalankan aplikasi di **Amazon EC2**, mengelola server **Linux (Ubuntu)**, dan menyusun alur deploy otomatis. Ini bukti arah karierku — bukan cuma teori di kelas.',
  '["# dari laptop ke cloud", "$ git push origin main", "→ GitHub Actions build & test", "→ Docker image siap jalan", "→ AWS EC2 aplikasi live ✓"]'::jsonb,
  array['AWS EC2', 'Linux', 'Docker', 'GitHub Actions', 'Git'],
  '[{"label": "GitHub ↗", "href": "https://github.com/yyred-max", "external": true}]'::jsonb,
  1
),
(
  'peduli-donor',
  '● Shipped · Didanai PKM-KC',
  '#2e9e4f',
  'Peduli Donor',
  'Aplikasi untuk membantu kebutuhan donor darah. Aku memimpin timnya dari ide sampai jadi produk (**Jul–Nov 2025**), lolos **pendanaan PKM-KC**, dan aplikasinya terdaftar **HKI** pada Oktober 2025.',
  null,
  array['Team Leader', 'Web App', 'PKM-KC', 'HKI'],
  '[{"label": "Cerita lengkapnya ↓", "href": "#pengalaman", "external": false}]'::jsonb,
  2
),
(
  'hushare',
  '● Live · Proyek tim',
  '#3b82c4',
  'Hushare',
  'Patungan hadiah saham tokenisasi secara berkelompok — nominal, total, saham, dan catatan **terenkripsi**, dengan refund persis kalau hadiah tidak dibuka. Dibangun bersama tim untuk **BNB Privacy Hackathon** di BSC testnet.',
  null,
  array['Web3', 'Enkripsi / FHE', 'BSC Testnet', 'Smart Contract'],
  '[{"label": "Demo live ↗", "href": "https://hushare.web.id/", "external": true}, {"label": "Repo ↗", "href": "https://github.com/arsenicbreaker/hushare", "external": true}]'::jsonb,
  3
),
(
  'splitbill',
  '● Live · Testnet',
  '#8a5fc0',
  'SplitBill',
  'Aplikasi patungan tagihan grup di jaringan **Stellar (Soroban)** dengan penyelesaian escrow: semua anggota menyetor dulu, baru dana diteruskan — tidak ada yang kabur dari patungan.',
  null,
  array['Stellar', 'Soroban', 'dApp', 'Escrow'],
  '[{"label": "Demo live ↗", "href": "https://stellar-meetup.vercel.app/", "external": true}, {"label": "Repo ↗", "href": "https://github.com/yyred-max/Stellar-meetup", "external": true}]'::jsonb,
  4
)
on conflict (slug) do nothing;

-- Jurnal Mandiri
insert into public.journal_entries (slug, topic, topic_label, date_label, title, summary, body, sort_order)
values
(
  'xdp-bahasa-bayi',
  'net',
  'Jaringan',
  '31 DES 2026 · VIDEO 87 DETIK',
  'XDP dijelaskan pakai bahasa bayi',
  'Konsep kernel Linux yang biasanya terdengar menakutkan, kujelaskan ulang sesederhana mungkin: satpam di gerbang paling depan yang memutuskan paket boleh masuk atau ditolak, sebelum paket sempat antre di dalam gedung.',
  '**Versi bahasa bayi:** bayangkan server itu gedung. Setiap paket jaringan adalah tamu yang datang. Cara lama: tamu masuk dulu, antre di resepsionis, baru diperiksa — gedung keburu penuh kalau tamunya jutaan. XDP menaruh satpam tepat di gerbang: tamu yang jelas-jelas bermasalah langsung disuruh pulang di pintu, yang baik dipersilakan masuk.

**Versi teknisnya:** XDP (eXpress Data Path) menjalankan program eBPF di driver kartu jaringan, sedini mungkin saat paket diterima — sebelum dialokasikan ke network stack kernel. Keputusannya bisa `XDP_DROP`, `XDP_PASS`, `XDP_TX`, atau `XDP_REDIRECT`. Karena bekerja sebelum antrean panjang di kernel, XDP cocok untuk mitigasi DDoS dan pemrosesan paket berkecepatan tinggi.

Video animasi 87 detiknya sudah kuupload dan sedang dalam peninjauan — tautannya kutambahkan di sini begitu lolos.',
  1
),
(
  'git-push-to-aws',
  'cloud',
  'Cloud & DevOps',
  'DES 2026 · CATATAN PRAKTIKUM',
  'Dari git push sampai aplikasi live di AWS',
  'Catatan praktik deployment pertamaku: bagaimana kode dari laptop bisa berjalan di server cloud, dan bagian mana saja yang harus dijaga supaya tetap hidup.',
  'Alur yang kupakai: `git push` memicu GitHub Actions untuk build dan test, aplikasi dibungkus jadi image Docker, lalu dijalankan di instance Amazon EC2 berbasis Ubuntu.

- **Security group** hanya membuka port yang perlu — SSH dan port aplikasi, bukan semuanya.
- **Docker** membuat lingkungan di laptop dan di server sama, jadi tidak ada lagi "di laptopku bisa".
- **CI/CD** menghilangkan deploy manual yang rawan lupa langkah; setiap push teruji dengan cara yang sama.

Pelajaran terbesarnya: deployment bukan langkah terakhir, tapi awal dari menjaga aplikasi tetap hidup — log, restart otomatis, dan tahu cara masuk ke server saat ada masalah.',
  2
),
(
  'linux-command-line',
  'linux',
  'Linux',
  '2026 · SEDANG BERJALAN',
  'Belajar command line Linux, satu bab sekali duduk',
  'Aku mempelajari The Linux Command Line bab demi bab sambil praktik langsung di Ubuntu — karena server cloud tidak punya tombol klik.',
  'Yang sudah jadi kebiasaan: navigasi dan manipulasi file tanpa GUI, izin akses (`chmod`/`chown`), pipe dan redirection untuk merangkai perintah, serta membaca log dengan `grep` dan `tail`.

Kenapa ini penting buat DevOps: hampir semua server berjalan di Linux, dan saat aplikasi bermasalah jam dua pagi, yang menyelamatkan adalah kemampuan membaca log dan memeriksa proses dari terminal — bukan dashboard yang cantik.

Belajar ini juga jadi fondasi untuk Red Hat Academy RH124 yang sedang kutempuh.',
  3
),
(
  'keamanan-jaringan-cisco-rh124',
  'sec',
  'Keamanan',
  '2026 · SEDANG DITEMPUH',
  'Keamanan jaringan: catatan dari Cisco & RH124',
  'Ringkasan belajarku di Cisco Cybersecurity Essentials, CyberOps Associate, dan Red Hat Academy RH124 — ditulis ulang dengan bahasaku sendiri supaya benar-benar paham, bukan sekadar selesai modul.',
  'Tiga hal yang paling menempel sejauh ini:

- **Prinsip hak akses terkecil:** beri akses secukupnya saja — berlaku untuk user Linux, IAM di AWS, sampai token API.
- **Log adalah saksi:** serangan hampir selalu meninggalkan jejak; yang membedakan adalah apakah ada yang membaca lognya.
- **Keamanan itu proses:** patch, backup, dan pemantauan rutin lebih menentukan daripada satu alat mahal.

Statusnya jujur: ketiganya masih **sedang ditempuh**, belum bersertifikat. Entri ini akan kuperbarui setiap modul selesai.',
  4
)
on conflict (slug) do nothing;

-- Galeri Polaroid
insert into public.gallery_items (category, title, caption, cat_label, description, svg_key, sort_order)
select * from (
  values
    ('proyek', 'Alur deployment AWS', 'alur deployment AWS-ku', 'Proyek · Diagram', 'Diagram alur deploy portofolio cloud-ku: kode di-push ke GitHub, GitHub Actions membangun dan menguji, Docker membungkus aplikasi jadi image, lalu berjalan di Amazon EC2 dengan Linux.', 'aws-flow', 1),
    ('proyek', 'Peduli Donor', 'Peduli Donor, didanai PKM-KC', 'Proyek · Shipped', 'Aplikasi donor darah yang kubangun bersama tim sebagai ketua PKM-KC (Jul–Nov 2025). Lolos pendanaan dan terdaftar HKI pada Oktober 2025.', 'peduli-donor', 2),
    ('proyek', 'Hushare', 'Hushare, hadiah terenkripsi', 'Proyek · Live', 'Patungan hadiah saham tokenisasi bersama tim: nominal, total, saham, dan catatan terenkripsi, refund persis kalau hadiah tidak dibuka. Live di BSC testnet untuk BNB Privacy Hackathon.', 'hushare', 3),
    ('proyek', 'SplitBill', 'SplitBill di Stellar', 'Proyek · Live', 'Patungan tagihan grup di Stellar (Soroban) dengan escrow: semua menyetor dulu, baru dana diteruskan. Demo live di testnet.', 'splitbill', 4),
    ('sertifikat', 'Dicoding — Cloud & Gen AI di AWS', 'sertifikat AWS Dicoding ✓', 'Sertifikat · 2026', 'Sertifikat penyelesaian Belajar Dasar Cloud dan Gen AI di AWS dari Dicoding, lulus Desember 2026. Fondasi praktik deployment AWS-ku.', 'cert-aws', 5),
    ('sertifikat', 'Dicoding — Spec-Driven Development', 'spec-driven dev dengan Kiro', 'Sertifikat · 2026', 'Sertifikat penyelesaian Spec-Driven Development dengan Kiro dari Dicoding, Desember 2026: menulis spesifikasi dulu, baru kode mengikuti.', 'cert-kiro', 6),
    ('kegiatan', 'Ketua tim PKM-KC', 'presentasi tim PKM-KC', 'Kegiatan · 2025', 'Memimpin tim Peduli Donor dari ide, pembagian tugas, sampai presentasi produk selama Jul–Nov 2025.', 'activity-pkm', 7),
    ('kegiatan', 'Roadshow Marketing Informatika', 'roadshow ke sekolah-sekolah', 'Kegiatan · 2026', 'Sebagai PJ Roadshow Marketing Informatika UISI, berhubungan langsung dengan sekolah-sekolah di Gresik dan sekitarnya — termasuk roadshow di MA Sains Roudlotul Qur''an.', 'activity-roadshow', 8)
) as v(category, title, caption, cat_label, description, svg_key, sort_order)
where not exists (select 1 from public.gallery_items);

-- Pengalaman
insert into public.experiences (period, title, description, badge_key, badge_label, badge_period, badge_color, sort_order)
select * from (
  values
    ('JUL – NOV 2025', 'Ketua Tim PKM-KC — Peduli Donor', 'Memimpin tim membangun aplikasi Peduli Donor hingga lolos pendanaan PKM-KC dan terdaftar HKI (Oktober 2025). Belajar membagi tugas, menjaga timeline, dan mempresentasikan produk.', 'pkm', 'Ketua PKM-KC', 'JUL – NOV 2025 · DIDANAI + HKI', '#e05252', 1),
    ('OKT & DES 2025', 'Freelance Data — Sribu', 'Dua proyek berbayar selesai: analisis dan visualisasi data untuk klien. Pengalaman pertama mengerjakan kebutuhan nyata dengan deadline dan revisi dari klien.', 'sribu', 'Freelance Sribu', 'OKT & DES 2025 · 2 PROYEK BERBAYAR SELESAI', '#3b82c4', 2),
    ('2025', 'Freelance Konten & Media Sosial UMKM', 'Membantu UMKM mengelola konten dan media sosial — dari ide, desain, sampai posting terjadwal.', null, null, null, null, 3),
    ('2025 – SEKARANG', 'Organisasi Kampus', 'Staff Ahli Divisi Minat & Bakat HIMATIF UISI (2025–2026) dan Staff Public Relation Marketing Informatika UISI, PJ Roadshow ke sekolah-sekolah di Gresik dan sekitarnya.', 'org', 'HIMATIF & Marketing', '2025 – SEKARANG', '#2e9e4f', 4),
    ('2024 – SEKARANG', 'S1 Informatika — UISI', 'Fakultas Teknologi Informasi dan Kreatif, Universitas Internasional Semen Indonesia. IPK 3.74/4.00. Fokus belajar saat ini: cloud, Linux, dan keamanan jaringan.', null, null, null, null, 5)
) as v(period, title, description, badge_key, badge_label, badge_period, badge_color, sort_order)
where not exists (select 1 from public.experiences);

-- Sertifikat
insert into public.certificates (status, title, issuer, sort_order)
select * from (
  values
    ('done', 'Belajar Dasar Cloud dan Gen AI di AWS', 'Dicoding · 2026', 1),
    ('done', 'Spec-Driven Development dengan Kiro', 'Dicoding · 2026', 2),
    ('doing', 'Red Hat Academy RH124', 'Linux System Administration', 3),
    ('doing', 'Cisco Cybersecurity Essentials & CyberOps Associate', 'Cisco Networking Academy', 4)
) as v(status, title, issuer, sort_order)
where not exists (select 1 from public.certificates);

-- Contoh Buku Tamu Awal
insert into public.guestbook_entries (name, role_or_org, message, sticker_color)
select * from (
  values
    ('Teman Kuliah UISI', 'Informatika ''24', 'Catatan XDP bahasa bayinya kebantu banget buat paham eBPF! Semangat magang DevOps-nya Yul 🚀', 'yellow'),
    ('Pengunjung Pertama', 'Cloud Enthusiast', 'Suka banget konsep portofolio notebook + backend Supabase-nya. Rapi dan autentik.', 'blue')
) as v(name, role_or_org, message, sticker_color)
where not exists (select 1 from public.guestbook_entries);
