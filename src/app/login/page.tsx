'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export default function LoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabase = createClient();
    if (!supabase) {
      setError('Supabase belum dikonfigurasi di .env.local.');
      return;
    }

    setBusy(true);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    router.push('/admin');
    router.refresh();
  };

  return (
    <main className="admin-wrap" style={{ maxWidth: 560, paddingTop: 64 }}>
      <div className="nb-card">
        <span className="tape" aria-hidden="true"></span>
        <p style={{ margin: '0 0 6px', fontFamily: 'var(--font-courier), monospace', fontSize: 13 }}>
          ADMIN PORTAL · SUPABASE AUTH
        </p>
        <h1 style={{ fontFamily: 'var(--font-caveat), cursive', fontSize: 42, margin: '0 0 10px' }}>
          Masuk ke Dashboard Yuliana
        </h1>

        {!configured ? (
          <div className="nb-feedback err">
            <b>Supabase belum dikonfigurasi.</b>
            <br />
            Salin <code>.env.example</code> menjadi <code>.env.local</code>, isi{' '}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> dan <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
            lalu jalankan SQL migration di folder <code>supabase/</code>.
          </div>
        ) : (
          <form className="nb-form" onSubmit={handleLogin}>
            <label>
              Email Admin
              <input
                type="email"
                className="nb-input"
                placeholder="yuliana@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                className="nb-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            <button className="btn" type="submit" disabled={busy}>
              {busy ? 'Memeriksa sesi...' : 'Masuk Admin →'}
            </button>
            {error && <div className="nb-feedback err">{error}</div>}
          </form>
        )}

        <div style={{ marginTop: 18 }}>
          <Link href="/" style={{ fontWeight: 700 }}>
            ← Kembali ke Portofolio
          </Link>
        </div>
      </div>
    </main>
  );
}
