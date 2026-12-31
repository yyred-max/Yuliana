import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AdminDashboard } from '@/components/AdminDashboard';
import { getAdminSession } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="admin-wrap" style={{ maxWidth: 680, paddingTop: 64 }}>
        <div className="nb-card">
          <span className="tape" aria-hidden="true"></span>
          <h1 style={{ fontFamily: 'var(--font-caveat), cursive', fontSize: 40, marginTop: 0 }}>
            Setup Supabase Diperlukan
          </h1>
          <p>
            Halaman <code>/admin</code> menggunakan Supabase Auth, PostgreSQL (RLS), dan Storage.
            Lengkapi langkah berikut untuk mengaktifkannya:
          </p>
          <ol style={{ lineHeight: 1.8 }}>
            <li>Buat project baru di Supabase Dashboard.</li>
            <li>
              Jalankan <code>supabase/migrations/0001_initial_schema.sql</code> dan{' '}
              <code>supabase/seed.sql</code> di SQL Editor.
            </li>
            <li>
              Buat user admin di <b>Authentication → Users</b>, lalu pastikan email-nya ada di tabel{' '}
              <code>public.admin_users</code>.
            </li>
            <li>
              Salin <code>.env.example</code> menjadi <code>.env.local</code> lalu restart server.
            </li>
          </ol>
          <div className="cta">
            <Link className="btn" href="/">
              ← Kembali ke Portofolio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const session = await getAdminSession();
  if (!session.email) {
    redirect('/login');
  }

  if (!session.isAdmin) {
    return (
      <main className="admin-wrap" style={{ maxWidth: 640, paddingTop: 64 }}>
        <div className="nb-card">
          <h1 style={{ fontFamily: 'var(--font-caveat), cursive', fontSize: 38, marginTop: 0 }}>
            Akses Admin Ditolak
          </h1>
          <p>
            Akun <b>{session.email}</b> berhasil login di Supabase Auth, tetapi belum terdaftar di
            tabel <code>public.admin_users</code> atau <code>ADMIN_EMAIL</code>.
          </p>
          <div className="cta">
            <Link className="btn ghost" href="/login">
              Ganti Akun
            </Link>
            <Link className="btn" href="/">
              Kembali ke Portofolio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <AdminDashboard adminEmail={session.email} />;
}
