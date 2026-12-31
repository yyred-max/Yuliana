export type JournalTopic = 'net' | 'cloud' | 'linux' | 'sec' | 'db';
export type GalleryCategory = 'proyek' | 'sertifikat' | 'kegiatan';
export type StickerColor = 'yellow' | 'pink' | 'green' | 'blue';

export interface ProfileSettings {
  status_text: string;
  cv_url: string;
  sketch_url: string;
  linkedin_url: string;
  github_url: string;
}

export interface ProjectLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface ProjectItem {
  id: string;
  slug: string;
  tag: string;
  tag_color: string;
  title: string;
  description: string;
  terminal_lines: string[] | null;
  stack: string[];
  links: ProjectLink[];
  sort_order: number;
  is_published: boolean;
}

export interface JournalComment {
  id: string;
  entry_id: string;
  author_name: string;
  content: string;
  is_approved: boolean;
  created_at: string;
}

export interface JournalEntry {
  id: string;
  slug: string;
  topic: JournalTopic;
  topic_label: string;
  date_label: string;
  title: string;
  summary: string;
  body: string;
  views_count: number;
  likes_count: number;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  comments?: JournalComment[];
}

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  title: string;
  caption: string;
  cat_label: string;
  description: string;
  image_url: string | null;
  svg_key: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface ExperienceItem {
  id: string;
  period: string;
  title: string;
  description: string;
  badge_key: string | null;
  badge_label: string | null;
  badge_period: string | null;
  badge_color: string | null;
  sort_order: number;
  is_published: boolean;
}

export interface CertificateItem {
  id: string;
  status: 'done' | 'doing';
  title: string;
  issuer: string;
  sort_order: number;
  is_published: boolean;
}

export interface GuestbookEntry {
  id: string;
  name: string;
  role_or_org: string | null;
  message: string;
  sticker_color: StickerColor;
  is_approved: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  organization: string | null;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface PortfolioData {
  supabaseConfigured: boolean;
  profile: ProfileSettings;
  projects: ProjectItem[];
  journalEntries: JournalEntry[];
  galleryItems: GalleryItem[];
  experiences: ExperienceItem[];
  certificates: CertificateItem[];
  guestbook: GuestbookEntry[];
}
