import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { StickerColor } from '@/types/portfolio';

export const dynamic = 'force-dynamic';

const VALID_COLORS = new Set<StickerColor>(['yellow', 'pink', 'green', 'blue']);

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ entries: [], supabaseConfigured: false });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ entries: [], supabaseConfigured: false });
  }

  const { data, error } = await supabase
    .from('guestbook_entries')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(24);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ entries: data ?? [], supabaseConfigured: true });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Backend Supabase belum dikonfigurasi. Lengkapi .env.local terlebih dahulu.' },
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
  const roleOrOrg = String(body.role_or_org ?? '').trim();
  const message = String(body.message ?? '').trim();
  const rawColor = String(body.sticker_color ?? 'yellow').trim() as StickerColor;
  const stickerColor: StickerColor = VALID_COLORS.has(rawColor) ? rawColor : 'yellow';

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: 'Nama harus antara 2–80 karakter.' }, { status: 400 });
  }
  if (message.length < 2 || message.length > 400) {
    return NextResponse.json({ error: 'Catatan buku tamu harus antara 2–400 karakter.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Klien Supabase tidak tersedia.' }, { status: 500 });
  }

  const { data, error } = await supabase
    .from('guestbook_entries')
    .insert({
      name,
      role_or_org: roleOrOrg || null,
      message,
      sticker_color: stickerColor,
      is_approved: true,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: `Gagal menyimpan catatan: ${error.message}` }, { status: 500 });
  }

  return NextResponse.json({ entry: data }, { status: 201 });
}
