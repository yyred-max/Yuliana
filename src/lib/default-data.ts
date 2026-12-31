import type {
  CertificateItem,
  ExperienceItem,
  GalleryItem,
  GuestbookEntry,
  JournalEntry,
  ProfileSettings,
  ProjectItem,
} from '@/types/portfolio';

export const DEFAULT_PROFILE: ProfileSettings = {
  status_text: 'Open to internship · Feb–Apr 2027',
  cv_url: '/cv-yuliana.pdf',
  sketch_url: '/images/desk-sketch.webp',
  linkedin_url: 'https://www.linkedin.com/in/yuliana-yuliana-3a8aa8328',
  github_url: 'https://github.com/yyred-max',
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'default-proj-1',
    slug: 'aws-deployment',
    tag: '● Fokus utama · DevOps',
    tag_color: '#b23a2e',
    title: 'Deployment AWS & Praktikum Cloud',
    description:
      'Portofolio praktikum cloud-ku: menjalankan aplikasi di **Amazon EC2**, mengelola server **Linux (Ubuntu)**, dan menyusun alur deploy otomatis. Ini bukti arah karierku — bukan cuma teori di kelas.',
    terminal_lines: [
      '# dari laptop ke cloud',
      '$ git push origin main',
      '→ GitHub Actions build & test',
      '→ Docker image siap jalan',
      '→ AWS EC2 aplikasi live ✓',
    ],
    stack: ['AWS EC2', 'Linux', 'Docker', 'GitHub Actions', 'Git'],
    links: [{ label: 'GitHub ↗', href: 'https://github.com/yyred-max', external: true }],
    sort_order: 1,
    is_published: true,
  },
  {
    id: 'default-proj-2',
    slug: 'peduli-donor',
    tag: '● Shipped · Didanai PKM-KC',
    tag_color: '#2e9e4f',
    title: 'Peduli Donor',
    description:
      'Aplikasi untuk membantu kebutuhan donor darah. Aku memimpin timnya dari ide sampai jadi produk (**Jul–Nov 2025**), lolos **pendanaan PKM-KC**, dan aplikasinya terdaftar **HKI** pada Oktober 2025.',
    terminal_lines: null,
    stack: ['Team Leader', 'Web App', 'PKM-KC', 'HKI'],
    links: [{ label: 'Cerita lengkapnya ↓', href: '#pengalaman', external: false }],
    sort_order: 2,
    is_published: true,
  },
  {
    id: 'default-proj-3',
    slug: 'hushare',
    tag: '● Live · Proyek tim',
    tag_color: '#3b82c4',
    title: 'Hushare',
    description:
      'Patungan hadiah saham tokenisasi secara berkelompok — nominal, total, saham, dan catatan **terenkripsi**, dengan refund persis kalau hadiah tidak dibuka. Dibangun bersama tim untuk **BNB Privacy Hackathon** di BSC testnet.',
    terminal_lines: null,
    stack: ['Web3', 'Enkripsi / FHE', 'BSC Testnet', 'Smart Contract'],
    links: [
      { label: 'Demo live ↗', href: 'https://hushare.web.id/', external: true },
      { label: 'Repo ↗', href: 'https://github.com/arsenicbreaker/hushare', external: true },
    ],
    sort_order: 3,
    is_published: true,
  },
  {
    id: 'default-proj-4',
    slug: 'splitbill',
    tag: '● Live · Testnet',
    tag_color: '#8a5fc0',
    title: 'SplitBill',
    description:
      'Aplikasi patungan tagihan grup di jaringan **Stellar (Soroban)** dengan penyelesaian escrow: semua anggota menyetor dulu, baru dana diteruskan — tidak ada yang kabur dari patungan.',
    terminal_lines: null,
    stack: ['Stellar', 'Soroban', 'dApp', 'Escrow'],
    links: [
      { label: 'Demo live ↗', href: 'https://stellar-meetup.vercel.app/', external: true },
      { label: 'Repo ↗', href: 'https://github.com/yyred-max/Stellar-meetup', external: true },
    ],
    sort_order: 4,
    is_published: true,
  },
];

export const DEFAULT_JOURNAL: JournalEntry[] = [
  {
    id: 'default-journal-1',
    slug: 'xdp-bahasa-bayi',
    topic: 'net',
    topic_label: 'Jaringan',
    date_label: '31 DES 2026 · VIDEO 87 DETIK',
    title: 'XDP dijelaskan pakai bahasa bayi',
    summary:
      'Konsep kernel Linux yang biasanya terdengar menakutkan, kujelaskan ulang sesederhana mungkin: satpam di gerbang paling depan yang memutuskan paket boleh masuk atau ditolak, sebelum paket sempat antre di dalam gedung.',
    body: `**Versi bahasa bayi:** bayangkan server itu gedung. Setiap paket jaringan adalah tamu yang datang. Cara lama: tamu masuk dulu, antre di resepsionis, baru diperiksa — gedung keburu penuh kalau tamunya jutaan. XDP menaruh satpam tepat di gerbang: tamu yang jelas-jelas bermasalah langsung disuruh pulang di pintu, yang baik dipersilakan masuk.

**Versi teknisnya:** XDP (eXpress Data Path) menjalankan program eBPF di driver kartu jaringan, sedini mungkin saat paket diterima — sebelum dialokasikan ke network stack kernel. Keputusannya bisa \`XDP_DROP\`, \`XDP_PASS\`, \`XDP_TX\`, atau \`XDP_REDIRECT\`. Karena bekerja sebelum antrean panjang di kernel, XDP cocok untuk mitigasi DDoS dan pemrosesan paket berkecepatan tinggi.

Video animasi 87 detiknya sudah kuupload dan sedang dalam peninjauan — tautannya kutambahkan di sini begitu lolos.`,
    views_count: 0,
    likes_count: 0,
    sort_order: 1,
    is_published: true,
    created_at: '2026-12-31T00:00:00.000Z',
    comments: [],
  },
  {
    id: 'default-journal-2',
    slug: 'git-push-to-aws',
    topic: 'cloud',
    topic_label: 'Cloud & DevOps',
    date_label: 'DES 2026 · CATATAN PRAKTIKUM',
    title: 'Dari git push sampai aplikasi live di AWS',
    summary:
      'Catatan praktik deployment pertamaku: bagaimana kode dari laptop bisa berjalan di server cloud, dan bagian mana saja yang harus dijaga supaya tetap hidup.',
    body: `Alur yang kupakai: \`git push\` memicu GitHub Actions untuk build dan test, aplikasi dibungkus jadi image Docker, lalu dijalankan di instance Amazon EC2 berbasis Ubuntu.

- **Security group** hanya membuka port yang perlu — SSH dan port aplikasi, bukan semuanya.
- **Docker** membuat lingkungan di laptop dan di server sama, jadi tidak ada lagi “di laptopku bisa”.
- **CI/CD** menghilangkan deploy manual yang rawan lupa langkah; setiap push teruji dengan cara yang sama.

Pelajaran terbesarnya: deployment bukan langkah terakhir, tapi awal dari menjaga aplikasi tetap hidup — log, restart otomatis, dan tahu cara masuk ke server saat ada masalah.`,
    views_count: 0,
    likes_count: 0,
    sort_order: 2,
    is_published: true,
    created_at: '2026-12-20T00:00:00.000Z',
    comments: [],
  },
  {
    id: 'default-journal-3',
    slug: 'linux-command-line',
    topic: 'linux',
    topic_label: 'Linux',
    date_label: '2026 · SEDANG BERJALAN',
    title: 'Belajar command line Linux, satu bab sekali duduk',
    summary:
      'Aku mempelajari The Linux Command Line bab demi bab sambil praktik langsung di Ubuntu — karena server cloud tidak punya tombol klik.',
    body: `Yang sudah jadi kebiasaan: navigasi dan manipulasi file tanpa GUI, izin akses (\`chmod\`/\`chown\`), pipe dan redirection untuk merangkai perintah, serta membaca log dengan \`grep\` dan \`tail\`.

Kenapa ini penting buat DevOps: hampir semua server berjalan di Linux, dan saat aplikasi bermasalah jam dua pagi, yang menyelamatkan adalah kemampuan membaca log dan memeriksa proses dari terminal — bukan dashboard yang cantik.

Belajar ini juga jadi fondasi untuk Red Hat Academy RH124 yang sedang kutempuh.`,
    views_count: 0,
    likes_count: 0,
    sort_order: 3,
    is_published: true,
    created_at: '2026-11-15T00:00:00.000Z',
    comments: [],
  },
  {
    id: 'default-journal-4',
    slug: 'keamanan-jaringan-cisco-rh124',
    topic: 'sec',
    topic_label: 'Keamanan',
    date_label: '2026 · SEDANG DITEMPUH',
    title: 'Keamanan jaringan: catatan dari Cisco & RH124',
    summary:
      'Ringkasan belajarku di Cisco Cybersecurity Essentials, CyberOps Associate, dan Red Hat Academy RH124 — ditulis ulang dengan bahasaku sendiri supaya benar-benar paham, bukan sekadar selesai modul.',
    body: `Tiga hal yang paling menempel sejauh ini:

- **Prinsip hak akses terkecil:** beri akses secukupnya saja — berlaku untuk user Linux, IAM di AWS, sampai token API.
- **Log adalah saksi:** serangan hampir selalu meninggalkan jejak; yang membedakan adalah apakah ada yang membaca lognya.
- **Keamanan itu proses:** patch, backup, dan pemantauan rutin lebih menentukan daripada satu alat mahal.

Statusnya jujur: ketiganya masih **sedang ditempuh**, belum bersertifikat. Entri ini akan kuperbarui setiap modul selesai.`,
    views_count: 0,
    likes_count: 0,
    sort_order: 4,
    is_published: true,
    created_at: '2026-10-10T00:00:00.000Z',
    comments: [],
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: 'default-gal-1',
    category: 'proyek',
    title: 'Alur deployment AWS',
    caption: 'alur deployment AWS-ku',
    cat_label: 'Proyek · Diagram',
    description:
      'Diagram alur deploy portofolio cloud-ku: kode di-push ke GitHub, GitHub Actions membangun dan menguji, Docker membungkus aplikasi jadi image, lalu berjalan di Amazon EC2 dengan Linux.',
    image_url: null,
    svg_key: 'aws-flow',
    sort_order: 1,
    is_published: true,
  },
  {
    id: 'default-gal-2',
    category: 'proyek',
    title: 'Peduli Donor',
    caption: 'Peduli Donor, didanai PKM-KC',
    cat_label: 'Proyek · Shipped',
    description:
      'Aplikasi donor darah yang kubangun bersama tim sebagai ketua PKM-KC (Jul–Nov 2025). Lolos pendanaan dan terdaftar HKI pada Oktober 2025.',
    image_url: null,
    svg_key: 'peduli-donor',
    sort_order: 2,
    is_published: true,
  },
  {
    id: 'default-gal-3',
    category: 'proyek',
    title: 'Hushare',
    caption: 'Hushare, hadiah terenkripsi',
    cat_label: 'Proyek · Live',
    description:
      'Patungan hadiah saham tokenisasi bersama tim: nominal, total, saham, dan catatan terenkripsi, refund persis kalau hadiah tidak dibuka. Live di BSC testnet untuk BNB Privacy Hackathon.',
    image_url: null,
    svg_key: 'hushare',
    sort_order: 3,
    is_published: true,
  },
  {
    id: 'default-gal-4',
    category: 'proyek',
    title: 'SplitBill',
    caption: 'SplitBill di Stellar',
    cat_label: 'Proyek · Live',
    description:
      'Patungan tagihan grup di Stellar (Soroban) dengan escrow: semua menyetor dulu, baru dana diteruskan. Demo live di testnet.',
    image_url: null,
    svg_key: 'splitbill',
    sort_order: 4,
    is_published: true,
  },
  {
    id: 'default-gal-5',
    category: 'sertifikat',
    title: 'Dicoding — Cloud & Gen AI di AWS',
    caption: 'sertifikat AWS Dicoding ✓',
    cat_label: 'Sertifikat · 2026',
    description:
      'Sertifikat penyelesaian Belajar Dasar Cloud dan Gen AI di AWS dari Dicoding, lulus Desember 2026. Fondasi praktik deployment AWS-ku.',
    image_url: null,
    svg_key: 'cert-aws',
    sort_order: 5,
    is_published: true,
  },
  {
    id: 'default-gal-6',
    category: 'sertifikat',
    title: 'Dicoding — Spec-Driven Development',
    caption: 'spec-driven dev dengan Kiro',
    cat_label: 'Sertifikat · 2026',
    description:
      'Sertifikat penyelesaian Spec-Driven Development dengan Kiro dari Dicoding, Desember 2026: menulis spesifikasi dulu, baru kode mengikuti.',
    image_url: null,
    svg_key: 'cert-kiro',
    sort_order: 6,
    is_published: true,
  },
  {
    id: 'default-gal-7',
    category: 'kegiatan',
    title: 'Ketua tim PKM-KC',
    caption: 'presentasi tim PKM-KC',
    cat_label: 'Kegiatan · 2025',
    description:
      'Memimpin tim Peduli Donor dari ide, pembagian tugas, sampai presentasi produk selama Jul–Nov 2025.',
    image_url: null,
    svg_key: 'activity-pkm',
    sort_order: 7,
    is_published: true,
  },
  {
    id: 'default-gal-8',
    category: 'kegiatan',
    title: 'Roadshow Marketing Informatika',
    caption: 'roadshow ke sekolah-sekolah',
    cat_label: 'Kegiatan · 2026',
    description:
      "Sebagai PJ Roadshow Marketing Informatika UISI, berhubungan langsung dengan sekolah-sekolah di Gresik dan sekitarnya — termasuk roadshow di MA Sains Roudlotul Qur'an.",
    image_url: null,
    svg_key: 'activity-roadshow',
    sort_order: 8,
    is_published: true,
  },
];

export const DEFAULT_EXPERIENCES: ExperienceItem[] = [
  {
    id: 'default-exp-1',
    period: 'JUL – NOV 2025',
    title: 'Ketua Tim PKM-KC — Peduli Donor',
    description:
      'Memimpin tim membangun aplikasi Peduli Donor hingga lolos pendanaan PKM-KC dan terdaftar HKI (Oktober 2025). Belajar membagi tugas, menjaga timeline, dan mempresentasikan produk.',
    badge_key: 'pkm',
    badge_label: 'Ketua PKM-KC',
    badge_period: 'JUL – NOV 2025 · DIDANAI + HKI',
    badge_color: '#e05252',
    sort_order: 1,
    is_published: true,
  },
  {
    id: 'default-exp-2',
    period: 'OKT & DES 2025',
    title: 'Freelance Data — Sribu',
    description:
      'Dua proyek berbayar selesai: analisis dan visualisasi data untuk klien. Pengalaman pertama mengerjakan kebutuhan nyata dengan deadline dan revisi dari klien.',
    badge_key: 'sribu',
    badge_label: 'Freelance Sribu',
    badge_period: 'OKT & DES 2025 · 2 PROYEK BERBAYAR SELESAI',
    badge_color: '#3b82c4',
    sort_order: 2,
    is_published: true,
  },
  {
    id: 'default-exp-3',
    period: '2025',
    title: 'Freelance Konten & Media Sosial UMKM',
    description:
      'Membantu UMKM mengelola konten dan media sosial — dari ide, desain, sampai posting terjadwal.',
    badge_key: null,
    badge_label: null,
    badge_period: null,
    badge_color: null,
    sort_order: 3,
    is_published: true,
  },
  {
    id: 'default-exp-4',
    period: '2025 – SEKARANG',
    title: 'Organisasi Kampus',
    description:
      'Staff Ahli Divisi Minat & Bakat HIMATIF UISI (2025–2026) dan Staff Public Relation Marketing Informatika UISI, PJ Roadshow ke sekolah-sekolah di Gresik dan sekitarnya.',
    badge_key: 'org',
    badge_label: 'HIMATIF & Marketing',
    badge_period: '2025 – SEKARANG',
    badge_color: '#2e9e4f',
    sort_order: 4,
    is_published: true,
  },
  {
    id: 'default-exp-5',
    period: '2024 – SEKARANG',
    title: 'S1 Informatika — UISI',
    description:
      'Fakultas Teknologi Informasi dan Kreatif, Universitas Internasional Semen Indonesia. IPK 3.74/4.00. Fokus belajar saat ini: cloud, Linux, dan keamanan jaringan.',
    badge_key: null,
    badge_label: null,
    badge_period: null,
    badge_color: null,
    sort_order: 5,
    is_published: true,
  },
];

export const DEFAULT_CERTIFICATES: CertificateItem[] = [
  {
    id: 'default-cert-1',
    status: 'done',
    title: 'Belajar Dasar Cloud dan Gen AI di AWS',
    issuer: 'Dicoding · 2026',
    sort_order: 1,
    is_published: true,
  },
  {
    id: 'default-cert-2',
    status: 'done',
    title: 'Spec-Driven Development dengan Kiro',
    issuer: 'Dicoding · 2026',
    sort_order: 2,
    is_published: true,
  },
  {
    id: 'default-cert-3',
    status: 'doing',
    title: 'Red Hat Academy RH124',
    issuer: 'Linux System Administration',
    sort_order: 3,
    is_published: true,
  },
  {
    id: 'default-cert-4',
    status: 'doing',
    title: 'Cisco Cybersecurity Essentials & CyberOps Associate',
    issuer: 'Cisco Networking Academy',
    sort_order: 4,
    is_published: true,
  },
];

export const DEFAULT_GUESTBOOK: GuestbookEntry[] = [
  {
    id: 'default-gb-1',
    name: 'Teman Kuliah UISI',
    role_or_org: "Informatika '24",
    message: 'Catatan XDP bahasa bayinya kebantu banget buat paham eBPF! Semangat magang DevOps-nya Yul.',
    sticker_color: 'yellow',
    is_approved: true,
    created_at: '2026-12-30T10:00:00.000Z',
  },
  {
    id: 'default-gb-2',
    name: 'Pengunjung Pertama',
    role_or_org: 'Cloud Enthusiast',
    message: 'Suka konsep portofolio notebook + backend Supabase-nya. Rapi dan autentik.',
    sticker_color: 'blue',
    is_approved: true,
    created_at: '2026-12-31T08:00:00.000Z',
  },
];
