import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getAdminSession();
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Akses ditolak. Login sebagai admin.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Supabase belum dikonfigurasi.' }, { status: 503 });
  }

  const [
    settingsRes,
    projectsRes,
    journalRes,
    commentsRes,
    galleryRes,
    expRes,
    certRes,
    messagesRes,
    guestbookRes,
  ] = await Promise.all([
    supabase.from('site_settings').select('*').eq('key', 'profile').maybeSingle(),
    supabase.from('projects').select('*').order('sort_order', { ascending: true }),
    supabase.from('journal_entries').select('*').order('sort_order', { ascending: true }),
    supabase.from('journal_comments').select('*').order('created_at', { ascending: false }),
    supabase.from('gallery_items').select('*').order('sort_order', { ascending: true }),
    supabase.from('experiences').select('*').order('sort_order', { ascending: true }),
    supabase.from('certificates').select('*').order('sort_order', { ascending: true }),
    supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
    supabase.from('guestbook_entries').select('*').order('created_at', { ascending: false }),
  ]);

  return NextResponse.json({
    adminEmail: session.email,
    profile: settingsRes.data?.value ?? null,
    projects: projectsRes.data ?? [],
    journalEntries: journalRes.data ?? [],
    journalComments: commentsRes.data ?? [],
    galleryItems: galleryRes.data ?? [],
    experiences: expRes.data ?? [],
    certificates: certRes.data ?? [],
    contactMessages: messagesRes.data ?? [],
    guestbookEntries: guestbookRes.data ?? [],
  });
}
