import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const configured = isSupabaseConfigured();
  if (!configured) {
    return NextResponse.json({
      ok: true,
      supabaseConfigured: false,
      connected: false,
      message: 'Supabase belum dikonfigurasi di .env.local (menggunakan data fallback lokal).',
    });
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ ok: false, supabaseConfigured: true, connected: false }, { status: 500 });
    }
    const { error } = await supabase.from('site_settings').select('key').limit(1);
    if (error) {
      return NextResponse.json({
        ok: false,
        supabaseConfigured: true,
        connected: false,
        error: error.message,
      }, { status: 503 });
    }
    return NextResponse.json({
      ok: true,
      supabaseConfigured: true,
      connected: true,
      message: 'Terhubung ke Supabase.',
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        supabaseConfigured: true,
        connected: false,
        error: err instanceof Error ? err.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
