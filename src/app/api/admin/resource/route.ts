import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const ALLOWED_TABLES = new Set([
  'projects',
  'journal_entries',
  'journal_comments',
  'gallery_items',
  'experiences',
  'certificates',
  'contact_messages',
  'guestbook_entries',
  'site_settings',
]);

async function requireAdminClient() {
  const session = await getAdminSession();
  if (!session.isAdmin) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { error: NextResponse.json({ error: 'Supabase belum dikonfigurasi' }, { status: 503 }) };
  }
  return { supabase };
}

export async function POST(request: Request) {
  const auth = await requireAdminClient();
  if ('error' in auth) return auth.error;

  const body = (await request.json()) as {
    table?: string;
    payload?: Record<string, unknown>;
  };

  if (!body.table || !ALLOWED_TABLES.has(body.table) || !body.payload) {
    return NextResponse.json({ error: 'Parameter table/payload tidak valid.' }, { status: 400 });
  }

  if (body.table === 'site_settings') {
    const key = String(body.payload.key ?? 'profile');
    const { data, error } = await auth.supabase
      .from('site_settings')
      .upsert({ key, value: body.payload.value ?? {} }, { onConflict: 'key' })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ data }, { status: 201 });
  }

  const { data, error } = await auth.supabase
    .from(body.table)
    .insert(body.payload)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminClient();
  if ('error' in auth) return auth.error;

  const body = (await request.json()) as {
    table?: string;
    id?: string;
    payload?: Record<string, unknown>;
  };

  if (!body.table || !ALLOWED_TABLES.has(body.table) || !body.id || !body.payload) {
    return NextResponse.json({ error: 'Parameter table/id/payload tidak valid.' }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from(body.table)
    .update(body.payload)
    .eq('id', body.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ data });
}

export async function DELETE(request: Request) {
  const auth = await requireAdminClient();
  if ('error' in auth) return auth.error;

  const body = (await request.json()) as { table?: string; id?: string };

  if (!body.table || !ALLOWED_TABLES.has(body.table) || !body.id) {
    return NextResponse.json({ error: 'Parameter table/id tidak valid.' }, { status: 400 });
  }

  const { error } = await auth.supabase.from(body.table).delete().eq('id', body.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
