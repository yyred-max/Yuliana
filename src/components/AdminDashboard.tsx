'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type {
  ContactMessage,
  GalleryCategory,
  GalleryItem,
  GuestbookEntry,
  JournalComment,
  JournalEntry,
  JournalTopic,
  ProfileSettings,
  ProjectItem,
} from '@/types/portfolio';

type TabKey = 'messages' | 'journal' | 'projects' | 'gallery' | 'community';

interface OverviewPayload {
  adminEmail: string;
  profile: ProfileSettings | null;
  projects: ProjectItem[];
  journalEntries: JournalEntry[];
  journalComments: JournalComment[];
  galleryItems: GalleryItem[];
  contactMessages: ContactMessage[];
  guestbookEntries: GuestbookEntry[];
}

export function AdminDashboard({ adminEmail }: { adminEmail: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('messages');
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Journal form
  const [jTopic, setJTopic] = useState<JournalTopic>('cloud');
  const [jTopicLabel, setJTopicLabel] = useState('Cloud & DevOps');
  const [jDateLabel, setJDateLabel] = useState('2027 · CATATAN BARU');
  const [jTitle, setJTitle] = useState('');
  const [jSummary, setJSummary] = useState('');
  const [jBody, setJBody] = useState('');

  // Project form
  const [pTag, setPTag] = useState('● Proyek · Baru');
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pStack, setPStack] = useState('Next.js, Supabase, Docker');
  const [pLinkLabel, setPLinkLabel] = useState('Repo GitHub ↗');
  const [pLinkHref, setPLinkHref] = useState('https://github.com/yyred-max');

  // Gallery form
  const [gCat, setGCat] = useState<GalleryCategory>('proyek');
  const [gTitle, setGTitle] = useState('');
  const [gCaption, setGCaption] = useState('');
  const [gCatLabel, setGCatLabel] = useState('Proyek · 2027');
  const [gDesc, setGDesc] = useState('');
  const [gImageUrl, setGImageUrl] = useState('');
  const [gUploading, setGUploading] = useState(false);

  // Profile settings
  const [statusText, setStatusText] = useState('Open to internship · Feb–Apr 2027');
  const [cvUrl, setCvUrl] = useState('/cv-yuliana.pdf');
  const [cvUploading, setCvUploading] = useState(false);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview');
      if (res.ok) {
        const json = (await res.json()) as OverviewPayload;
        setData(json);
        if (json.profile) {
          setStatusText(json.profile.status_text);
          setCvUrl(json.profile.cv_url);
        }
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleLogout = async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  const mutateResource = async (
    method: 'POST' | 'PATCH' | 'DELETE',
    body: Record<string, unknown>,
    successMsg: string
  ) => {
    setFeedback(null);
    const res = await fetch('/api/admin/resource', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      setFeedback(`Error: ${json.error ?? 'Operasi gagal'}`);
      return false;
    }
    setFeedback(successMsg);
    await loadOverview();
    return true;
  };

  const handleUploadFile = async (file: File, folder: string): Promise<string | null> => {
    const form = new FormData();
    form.append('file', file);
    form.append('folder', folder);
    const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
    const json = (await res.json()) as { publicUrl?: string; error?: string };
    if (!res.ok || !json.publicUrl) {
      setFeedback(`Upload gagal: ${json.error ?? 'Unknown error'}`);
      return null;
    }
    return json.publicUrl;
  };

  const handleCreateJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = `${jTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;
    const ok = await mutateResource(
      'POST',
      {
        table: 'journal_entries',
        payload: {
          slug,
          topic: jTopic,
          topic_label: jTopicLabel,
          date_label: jDateLabel,
          title: jTitle,
          summary: jSummary,
          body: jBody,
          sort_order: (data?.journalEntries.length ?? 0) + 1,
          is_published: true,
        },
      },
      'Jurnal baru berhasil diterbitkan ✓'
    );
    if (ok) {
      setJTitle('');
      setJSummary('');
      setJBody('');
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const slug = `${pTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`;
    const ok = await mutateResource(
      'POST',
      {
        table: 'projects',
        payload: {
          slug,
          tag: pTag,
          tag_color: '#2e9e4f',
          title: pTitle,
          description: pDesc,
          stack: pStack
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          links: pLinkHref ? [{ label: pLinkLabel || 'Detail ↗', href: pLinkHref, external: true }] : [],
          sort_order: (data?.projects.length ?? 0) + 1,
          is_published: true,
        },
      },
      'Proyek baru berhasil ditambahkan ✓'
    );
    if (ok) {
      setPTitle('');
      setPDesc('');
    }
  };

  const handleCreateGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await mutateResource(
      'POST',
      {
        table: 'gallery_items',
        payload: {
          category: gCat,
          title: gTitle,
          caption: gCaption,
          cat_label: gCatLabel,
          description: gDesc,
          image_url: gImageUrl || null,
          svg_key: gImageUrl ? null : 'aws-flow',
          sort_order: (data?.galleryItems.length ?? 0) + 1,
          is_published: true,
        },
      },
      'Item galeri baru ditambahkan ✓'
    );
    if (ok) {
      setGTitle('');
      setGCaption('');
      setGDesc('');
      setGImageUrl('');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await mutateResource(
      'POST',
      {
        table: 'site_settings',
        payload: {
          key: 'profile',
          value: {
            ...(data?.profile ?? {
              sketch_url: '/images/desk-sketch.webp',
              linkedin_url: 'https://www.linkedin.com/in/yuliana-yuliana-3a8aa8328',
              github_url: 'https://github.com/yyred-max',
            }),
            status_text: statusText,
            cv_url: cvUrl,
          },
        },
      },
      'Pengaturan profil & CV diperbarui ✓'
    );
  };

  return (
    <main className="admin-wrap">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <div>
          <p style={{ margin: 0, fontFamily: 'var(--font-courier), monospace', fontSize: 13 }}>
            CMS &amp; INBOX DASHBOARD · {adminEmail}
          </p>
          <h1 style={{ fontFamily: 'var(--font-caveat), cursive', fontSize: 44, margin: 0 }}>
            Catatan &amp; Backend Yuliana
          </h1>
        </div>
        <div className="cta" style={{ marginTop: 0 }}>
          <Link className="btn ghost sm" href="/">
            ← Lihat Portofolio
          </Link>
          <button className="btn sm" type="button" onClick={handleLogout}>
            Keluar
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`nb-feedback ${feedback.startsWith('Error') || feedback.startsWith('Upload gagal') ? 'err' : 'ok'}`}
          style={{ marginTop: 14 }}
        >
          {feedback}
        </div>
      )}

      <div className="admin-tabs">
        <button
          type="button"
          className={tab === 'messages' ? 'active' : ''}
          onClick={() => setTab('messages')}
        >
          Pesan Masuk ({data?.contactMessages.length ?? 0})
        </button>
        <button
          type="button"
          className={tab === 'journal' ? 'active' : ''}
          onClick={() => setTab('journal')}
        >
          Jurnal Mandiri ({data?.journalEntries.length ?? 0})
        </button>
        <button
          type="button"
          className={tab === 'projects' ? 'active' : ''}
          onClick={() => setTab('projects')}
        >
          Proyek ({data?.projects.length ?? 0})
        </button>
        <button
          type="button"
          className={tab === 'gallery' ? 'active' : ''}
          onClick={() => setTab('gallery')}
        >
          Galeri &amp; Storage ({data?.galleryItems.length ?? 0})
        </button>
        <button
          type="button"
          className={tab === 'community' ? 'active' : ''}
          onClick={() => setTab('community')}
        >
          Buku Tamu, Komentar &amp; CV
        </button>
      </div>

      {loading && <p>Memuat data dari Supabase...</p>}

      {!loading && data && tab === 'messages' && (
        <div className="admin-list">
          {data.contactMessages.length === 0 ? (
            <div className="admin-row">Belum ada pesan masuk dari form kontak.</div>
          ) : (
            data.contactMessages.map((msg) => (
              <div className="admin-row" key={msg.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <b>{msg.name}</b> ({msg.email}){' '}
                    {msg.organization ? `· ${msg.organization}` : ''}
                    <div style={{ fontFamily: 'var(--font-courier), monospace', fontSize: 12.5, color: 'var(--muted)' }}>
                      {msg.subject} · {new Date(msg.created_at).toLocaleString('id-ID')} ·{' '}
                      {msg.is_read ? 'Sudah dibaca' : 'BELUM DIBACA'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn ghost sm"
                      onClick={() =>
                        mutateResource(
                          'PATCH',
                          {
                            table: 'contact_messages',
                            id: msg.id,
                            payload: { is_read: !msg.is_read },
                          },
                          'Status pesan diperbarui ✓'
                        )
                      }
                    >
                      {msg.is_read ? 'Tandai Belum Dibaca' : 'Tandai Dibaca'}
                    </button>
                    <button
                      type="button"
                      className="btn sm"
                      onClick={() =>
                        mutateResource(
                          'DELETE',
                          { table: 'contact_messages', id: msg.id },
                          'Pesan dihapus ✓'
                        )
                      }
                    >
                      Hapus
                    </button>
                  </div>
                </div>
                <p style={{ margin: '10px 0 0', whiteSpace: 'pre-wrap' }}>{msg.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {!loading && data && tab === 'journal' && (
        <div className="nb-grid">
          <div className="nb-card">
            <h3 style={{ marginTop: 0 }}>Tulis Jurnal Baru</h3>
            <form className="nb-form" onSubmit={handleCreateJournal}>
              <label>
                Kategori Topik
                <select
                  className="nb-select"
                  value={jTopic}
                  onChange={(e) => setJTopic(e.target.value as JournalTopic)}
                >
                  <option value="cloud">Cloud &amp; DevOps</option>
                  <option value="net">Jaringan</option>
                  <option value="linux">Linux</option>
                  <option value="sec">Keamanan</option>
                  <option value="db">Database &amp; Backend</option>
                </select>
              </label>
              <label>
                Label Topik
                <input
                  className="nb-input"
                  value={jTopicLabel}
                  onChange={(e) => setJTopicLabel(e.target.value)}
                  required
                />
              </label>
              <label>
                Label Tanggal
                <input
                  className="nb-input"
                  value={jDateLabel}
                  onChange={(e) => setJDateLabel(e.target.value)}
                  required
                />
              </label>
              <label>
                Judul Catatan
                <input
                  className="nb-input"
                  value={jTitle}
                  onChange={(e) => setJTitle(e.target.value)}
                  required
                />
              </label>
              <label>
                Ringkasan Singkat
                <textarea
                  className="nb-textarea"
                  value={jSummary}
                  onChange={(e) => setJSummary(e.target.value)}
                  required
                />
              </label>
              <label>
                Isi Lengkap (dukung **tebal**, `kode`, dan bullet `- `)
                <textarea
                  className="nb-textarea"
                  style={{ minHeight: 150 }}
                  value={jBody}
                  onChange={(e) => setJBody(e.target.value)}
                  required
                />
              </label>
              <button className="btn" type="submit">
                Terbitkan Jurnal ✓
              </button>
            </form>
          </div>

          <div className="admin-list">
            {data.journalEntries.map((j) => (
              <div className="admin-row" key={j.id}>
                <b>{j.title}</b>
                <div style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 10px' }}>
                  {j.topic_label} · {j.date_label} · 👁 {j.views_count} · ♥ {j.likes_count} ·{' '}
                  {j.is_published ? 'Tayang' : 'Draft'}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() =>
                      mutateResource(
                        'PATCH',
                        {
                          table: 'journal_entries',
                          id: j.id,
                          payload: { is_published: !j.is_published },
                        },
                        'Visibilitas jurnal diubah ✓'
                      )
                    }
                  >
                    {j.is_published ? 'Jadikan Draft' : 'Tayangkan'}
                  </button>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() =>
                      mutateResource(
                        'DELETE',
                        { table: 'journal_entries', id: j.id },
                        'Jurnal dihapus ✓'
                      )
                    }
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && data && tab === 'projects' && (
        <div className="nb-grid">
          <div className="nb-card">
            <h3 style={{ marginTop: 0 }}>Tambah Proyek Unggulan</h3>
            <form className="nb-form" onSubmit={handleCreateProject}>
              <label>
                Tag Status
                <input
                  className="nb-input"
                  value={pTag}
                  onChange={(e) => setPTag(e.target.value)}
                  required
                />
              </label>
              <label>
                Judul Proyek
                <input
                  className="nb-input"
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  required
                />
              </label>
              <label>
                Deskripsi (dukung **tebal**)
                <textarea
                  className="nb-textarea"
                  value={pDesc}
                  onChange={(e) => setPDesc(e.target.value)}
                  required
                />
              </label>
              <label>
                Tech Stack (pisahkan dengan koma)
                <input
                  className="nb-input"
                  value={pStack}
                  onChange={(e) => setPStack(e.target.value)}
                />
              </label>
              <label>
                Label Tautan
                <input
                  className="nb-input"
                  value={pLinkLabel}
                  onChange={(e) => setPLinkLabel(e.target.value)}
                />
              </label>
              <label>
                URL Tautan
                <input
                  className="nb-input"
                  value={pLinkHref}
                  onChange={(e) => setPLinkHref(e.target.value)}
                />
              </label>
              <button className="btn" type="submit">
                Simpan Proyek ✓
              </button>
            </form>
          </div>

          <div className="admin-list">
            {data.projects.map((p) => (
              <div className="admin-row" key={p.id}>
                <b>{p.title}</b>
                <div style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 10px' }}>
                  {p.tag} · {p.stack.join(', ')} · {p.is_published ? 'Tayang' : 'Draft'}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn ghost sm"
                    onClick={() =>
                      mutateResource(
                        'PATCH',
                        {
                          table: 'projects',
                          id: p.id,
                          payload: { is_published: !p.is_published },
                        },
                        'Status proyek diubah ✓'
                      )
                    }
                  >
                    {p.is_published ? 'Sembunyikan' : 'Tayangkan'}
                  </button>
                  <button
                    type="button"
                    className="btn sm"
                    onClick={() =>
                      mutateResource('DELETE', { table: 'projects', id: p.id }, 'Proyek dihapus ✓')
                    }
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && data && tab === 'gallery' && (
        <div className="nb-grid">
          <div className="nb-card">
            <h3 style={{ marginTop: 0 }}>Tambah Polaroid Galeri</h3>
            <form className="nb-form" onSubmit={handleCreateGallery}>
              <label>
                Kategori
                <select
                  className="nb-select"
                  value={gCat}
                  onChange={(e) => setGCat(e.target.value as GalleryCategory)}
                >
                  <option value="proyek">Proyek</option>
                  <option value="sertifikat">Sertifikat</option>
                  <option value="kegiatan">Kegiatan</option>
                </select>
              </label>
              <label>
                Judul Lightbox
                <input
                  className="nb-input"
                  value={gTitle}
                  onChange={(e) => setGTitle(e.target.value)}
                  required
                />
              </label>
              <label>
                Caption Polaroid
                <input
                  className="nb-input"
                  value={gCaption}
                  onChange={(e) => setGCaption(e.target.value)}
                  required
                />
              </label>
              <label>
                Sub-label Kategori
                <input
                  className="nb-input"
                  value={gCatLabel}
                  onChange={(e) => setGCatLabel(e.target.value)}
                  required
                />
              </label>
              <label>
                Upload Foto ke Supabase Storage (PNG/JPG/WebP)
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setGUploading(true);
                    const url = await handleUploadFile(file, 'gallery');
                    if (url) setGImageUrl(url);
                    setGUploading(false);
                  }}
                />
              </label>
              <label>
                Atau URL Gambar
                <input
                  className="nb-input"
                  placeholder="https://..."
                  value={gImageUrl}
                  onChange={(e) => setGImageUrl(e.target.value)}
                />
              </label>
              <label>
                Deskripsi
                <textarea
                  className="nb-textarea"
                  value={gDesc}
                  onChange={(e) => setGDesc(e.target.value)}
                  required
                />
              </label>
              <button className="btn" type="submit" disabled={gUploading}>
                {gUploading ? 'Mengunggah foto...' : 'Tambah ke Galeri ✓'}
              </button>
            </form>
          </div>

          <div className="admin-list">
            {data.galleryItems.map((g) => (
              <div className="admin-row" key={g.id}>
                <b>{g.title}</b> — <i>{g.caption}</i>
                <div style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 10px' }}>
                  {g.cat_label} · {g.image_url ? 'Foto Storage' : `SVG (${g.svg_key})`}
                </div>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() =>
                    mutateResource(
                      'DELETE',
                      { table: 'gallery_items', id: g.id },
                      'Item galeri dihapus ✓'
                    )
                  }
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && data && tab === 'community' && (
        <div className="nb-grid">
          <div className="nb-card">
            <h3 style={{ marginTop: 0 }}>Pengaturan Profil &amp; Upload CV</h3>
            <form className="nb-form" onSubmit={handleSaveProfile}>
              <label>
                Status Banner (Navbar)
                <input
                  className="nb-input"
                  value={statusText}
                  onChange={(e) => setStatusText(e.target.value)}
                  required
                />
              </label>
              <label>
                Upload CV PDF Baru ke Supabase Storage
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setCvUploading(true);
                    const url = await handleUploadFile(file, 'cv');
                    if (url) setCvUrl(url);
                    setCvUploading(false);
                  }}
                />
              </label>
              <label>
                URL CV Aktif
                <input
                  className="nb-input"
                  value={cvUrl}
                  onChange={(e) => setCvUrl(e.target.value)}
                  required
                />
              </label>
              <button className="btn" type="submit" disabled={cvUploading}>
                {cvUploading ? 'Mengunggah PDF...' : 'Simpan Pengaturan ✓'}
              </button>
            </form>
          </div>

          <div className="admin-list">
            <h3 style={{ margin: '0 0 6px' }}>Moderasi Buku Tamu ({data.guestbookEntries.length})</h3>
            {data.guestbookEntries.map((gb) => (
              <div className="admin-row" key={gb.id}>
                <b>{gb.name}</b> {gb.role_or_org ? `(${gb.role_or_org})` : ''}
                <p style={{ margin: '4px 0 8px' }}>{gb.message}</p>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() =>
                    mutateResource(
                      'DELETE',
                      { table: 'guestbook_entries', id: gb.id },
                      'Catatan buku tamu dihapus ✓'
                    )
                  }
                >
                  Hapus
                </button>
              </div>
            ))}

            <h3 style={{ margin: '14px 0 6px' }}>
              Moderasi Komentar Jurnal ({data.journalComments.length})
            </h3>
            {data.journalComments.map((jc) => (
              <div className="admin-row" key={jc.id}>
                <b>{jc.author_name}</b>
                <p style={{ margin: '4px 0 8px' }}>{jc.content}</p>
                <button
                  type="button"
                  className="btn sm"
                  onClick={() =>
                    mutateResource(
                      'DELETE',
                      { table: 'journal_comments', id: jc.id },
                      'Komentar dihapus ✓'
                    )
                  }
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
