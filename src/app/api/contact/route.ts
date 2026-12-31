import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error: 'Backend Supabase belum dikonfigurasi. Lengkapi .env.local terlebih dahulu.',
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  const name = String(body.name ?? '').trim();
  const email = String(body.email ?? '').trim();
  const organization = String(body.organization ?? '').trim();
  const subject = String(body.subject ?? 'Peluang Magang / Kolaborasi').trim();
  const message = String(body.message ?? '').trim();

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: 'Nama harus antara 2–120 karakter.' }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json({ error: 'Format email tidak valid.' }, { status: 400 });
  }
  if (message.length < 5 || message.length > 3000) {
    return NextResponse.json({ error: 'Pesan harus antara 5–3000 karakter.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Klien Supabase tidak tersedia.' }, { status: 500 });
  }

  const { error } = await supabase.from('contact_messages').insert({
    name,
    email,
    organization: organization || null,
    subject: subject || 'Peluang Magang / Kolaborasi',
    message,
  });

  if (error) {
    return NextResponse.json({ error: `Gagal menyimpan pesan: ${error.message}` }, { status: 500 });
  }

  return NextResponse.json({ ok: true, message: 'Pesan terkirim dan tersimpan di Supabase!' }, { status: 201 });
}
