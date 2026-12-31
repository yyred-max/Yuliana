import {
  DEFAULT_CERTIFICATES,
  DEFAULT_EXPERIENCES,
  DEFAULT_GALLERY,
  DEFAULT_GUESTBOOK,
  DEFAULT_JOURNAL,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
} from './default-data';
import { isSupabaseConfigured } from './supabase/config';
import { createServerSupabaseClient } from './supabase/server';
import type {
  CertificateItem,
  ExperienceItem,
  GalleryItem,
  GuestbookEntry,
  JournalComment,
  JournalEntry,
  PortfolioData,
  ProfileSettings,
  ProjectItem,
} from '@/types/portfolio';

export async function getPortfolioData(): Promise<PortfolioData> {
  const configured = isSupabaseConfigured();

  if (!configured) {
    return {
      supabaseConfigured: false,
      profile: DEFAULT_PROFILE,
      projects: DEFAULT_PROJECTS,
      journalEntries: DEFAULT_JOURNAL,
      galleryItems: DEFAULT_GALLERY,
      experiences: DEFAULT_EXPERIENCES,
      certificates: DEFAULT_CERTIFICATES,
      guestbook: DEFAULT_GUESTBOOK,
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error('Supabase client unavailable');
    }

    const [
      settingsRes,
      projectsRes,
      journalRes,
      commentsRes,
      galleryRes,
      expRes,
      certRes,
      guestbookRes,
    ] = await Promise.all([
      supabase.from('site_settings').select('value').eq('key', 'profile').maybeSingle(),
      supabase
        .from('projects')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('journal_entries')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('journal_comments')
        .select('*')
        .eq('is_approved', true)
        .order('created_at', { ascending: true }),
      supabase
        .from('gallery_items')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('experiences')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('certificates')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('guestbook_entries')
        .select('*')
        .eq('is_approved', true)
        .order('created_at', { ascending: false })
        .limit(24),
    ]);

    const commentsByEntry = new Map<string, JournalComment[]>();
    for (const c of (commentsRes.data ?? []) as JournalComment[]) {
      const list = commentsByEntry.get(c.entry_id) ?? [];
      list.push(c);
      commentsByEntry.set(c.entry_id, list);
    }

    const journalRows = ((journalRes.data ?? []) as JournalEntry[]).map((entry) => ({
      ...entry,
      comments: commentsByEntry.get(entry.id) ?? [],
    }));

    const profileValue = settingsRes.data?.value as Partial<ProfileSettings> | undefined;

    return {
      supabaseConfigured: true,
      profile: {
        ...DEFAULT_PROFILE,
        ...(profileValue ?? {}),
      },
      projects:
        projectsRes.data && projectsRes.data.length > 0
          ? (projectsRes.data as ProjectItem[])
          : DEFAULT_PROJECTS,
      journalEntries: journalRows.length > 0 ? journalRows : DEFAULT_JOURNAL,
      galleryItems:
        galleryRes.data && galleryRes.data.length > 0
          ? (galleryRes.data as GalleryItem[])
          : DEFAULT_GALLERY,
      experiences:
        expRes.data && expRes.data.length > 0
          ? (expRes.data as ExperienceItem[])
          : DEFAULT_EXPERIENCES,
      certificates:
        certRes.data && certRes.data.length > 0
          ? (certRes.data as CertificateItem[])
          : DEFAULT_CERTIFICATES,
      guestbook: (guestbookRes.data ?? []) as GuestbookEntry[],
    };
  } catch (err) {
    console.error('[portfolio-data] Fallback ke data default:', err);
    return {
      supabaseConfigured: true,
      profile: DEFAULT_PROFILE,
      projects: DEFAULT_PROJECTS,
      journalEntries: DEFAULT_JOURNAL,
      galleryItems: DEFAULT_GALLERY,
      experiences: DEFAULT_EXPERIENCES,
      certificates: DEFAULT_CERTIFICATES,
      guestbook: DEFAULT_GUESTBOOK,
    };
  }
}
