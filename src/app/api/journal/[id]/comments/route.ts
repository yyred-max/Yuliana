import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isSupabaseConfigured() || !UUID_RE.test(id)) {
    return NextResponse.json({ comments: [] });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ comments: [] });
  }

  const { data, error } = await supabase
    .from('journal_comments')
    .select('*')
    .eq('entry_id', id)
    .eq('is_approved', true)
    .order('created_at', { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ comments: data ?? [] });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: 'Backend Supabase belum dikonfigurasi. Lengkapi .env.local terlebih dahulu.' },
      { status: 503 }
    );
  }
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: 'ID jurnal tidak valid.' }, { status: 400 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid.' }, { status: 400 });
  }

  const authorName = String(body.author_name ?? '').trim();
  const content = String(body.content ?? '').trim();

  if (authorName.length < 2 || authorName.length > 80) {
    return NextResponse.json({ error: 'Nama harus antara 2–80 karakter.' }, { status: 400 });
  }
  if (content.length < 2 || content.length > 1000) {
    return NextResponse.json({ error: 'Komentar harus antara 2–1000 karakter.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Klien Supabase tidak tersedia.' }, { status: 500 });
  }

  const { data, error } = await supabase
    .from('journal_comments')
    .insert({
      entry_id: id,
      author_name: authorName,
      content,
      is_approved: true,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: `Gagal mengirim komentar: ${error.message}` }, { status: 500 });
  }

  return NextResponse.json({ comment: data }, { status: 201 });
}
