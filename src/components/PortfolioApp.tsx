'use client';

import Link from 'next/link';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GalleryArtwork } from './GalleryArtwork';
import { InlineMarkup, JournalBodyRenderer } from './RichText';
import type {
  GalleryCategory,
  GalleryItem,
  GuestbookEntry,
  JournalComment,
  JournalEntry,
  PortfolioData,
  StickerColor,
} from '@/types/portfolio';

export function PortfolioApp({ initialData }: { initialData: PortfolioData }) {
  const {
    supabaseConfigured,
    profile,
    projects,
    journalEntries,
    galleryItems,
    experiences,
    certificates,
    guestbook: initialGuestbook,
  } = initialData;

  // Theme toggle
  const [dark, setDark] = useState(false);
  useEffect(() => {
    document.body.classList.toggle('dark', dark);
  }, [dark]);

  // Typed greeting + marker sweep
  const [typedText, setTypedText] = useState('');
  const [marksOn, setMarksOn] = useState(false);
  useEffect(() => {
    const fullText = "Hi, I'm Yuliana";
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTypedText(fullText);
      setMarksOn(true);
      return;
    }
    let idx = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      if (idx <= fullText.length) {
        setTypedText(fullText.slice(0, idx));
        idx += 1;
        timer = setTimeout(step, idx < 5 ? 90 : 65);
      } else {
        timer = setTimeout(() => setMarksOn(true), 250);
      }
    };
    step();
    return () => clearTimeout(timer);
  }, []);

  // Clickable experience badges in hero
  const badgeExperiences = useMemo(
    () => experiences.filter((e) => e.badge_key && e.badge_label),
    [experiences]
  );
  const [activeBadgeKey, setActiveBadgeKey] = useState<string | null>(null);
  const activeBadge = badgeExperiences.find((e) => e.badge_key === activeBadgeKey) ?? null;

  // Sketch parallax
  const sketchImgRef = useRef<HTMLImageElement | null>(null);
  const handleSketchMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    if (sketchImgRef.current) {
      sketchImgRef.current.style.transform = `scale(1.06) translate(${x * -14}px, ${y * -10}px)`;
    }
  };
  const handleSketchLeave = () => {
    if (sketchImgRef.current) {
      sketchImgRef.current.style.transform = '';
    }
  };

  // Gallery filter + lightbox
  const [galleryFilter, setGalleryFilter] = useState<'semua' | GalleryCategory>('semua');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'semua') return galleryItems;
    return galleryItems.filter((item) => item.category === galleryFilter);
  }, [galleryFilter, galleryItems]);

  useEffect(() => {
    if (!lightboxItem) {
      document.body.style.overflow = '';
      return;
    }
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
    };
  }, [lightboxItem]);

  // Journal interactive state (views, likes, comments)
  const [journals, setJournals] = useState<JournalEntry[]>(journalEntries);
  const [viewedIds, setViewedIds] = useState<Record<string, boolean>>({});
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<
    Record<string, { author_name: string; content: string; busy?: boolean; msg?: string }>
  >({});

  useEffect(() => {
    try {
      const saved = localStorage.getItem('yuliana_liked_journals');
      if (saved) setLikedIds(JSON.parse(saved) as Record<string, boolean>);
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleJournalToggle = async (entry: JournalEntry, isOpen: boolean) => {
    if (!isOpen || viewedIds[entry.id]) return;
    setViewedIds((prev) => ({ ...prev, [entry.id]: true }));
    if (!supabaseConfigured) return;

    try {
      const res = await fetch(`/api/journal/${entry.id}/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'view' }),
      });
      if (res.ok) {
        const data = (await res.json()) as { count?: number };
        if (typeof data.count === 'number') {
          setJournals((prev) =>
            prev.map((j) => (j.id === entry.id ? { ...j, views_count: data.count! } : j))
          );
        }
      }
    } catch {
      // non-blocking
    }
  };

  const handleLikeJournal = async (entry: JournalEntry) => {
    if (likedIds[entry.id]) return;
    const nextLiked = { ...likedIds, [entry.id]: true };
    setLikedIds(nextLiked);
    try {
      localStorage.setItem('yuliana_liked_journals', JSON.stringify(nextLiked));
    } catch {
      // ignore
    }

    setJournals((prev) =>
      prev.map((j) => (j.id === entry.id ? { ...j, likes_count: j.likes_count + 1 } : j))
    );

    if (!supabaseConfigured) return;

    try {
      const res = await fetch(`/api/journal/${entry.id}/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'like' }),
      });
      if (res.ok) {
        const data = (await res.json()) as { count?: number };
        if (typeof data.count === 'number') {
          setJournals((prev) =>
            prev.map((j) => (j.id === entry.id ? { ...j, likes_count: data.count! } : j))
          );
        }
      }
    } catch {
      // ignore
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent, entryId: string) => {
    e.preventDefault();
    const current = commentInputs[entryId] ?? { author_name: '', content: '' };
    if (!current.author_name.trim() || !current.content.trim()) {
      setCommentInputs((prev) => ({
        ...prev,
        [entryId]: { ...current, msg: 'Isi nama dan komentar dulu ya.' },
      }));
      return;
    }

    setCommentInputs((prev) => ({
      ...prev,
      [entryId]: { ...current, busy: true, msg: undefined },
    }));

    try {
      const res = await fetch(`/api/journal/${entryId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author_name: current.author_name.trim(),
          content: current.content.trim(),
        }),
      });
      const data = (await res.json()) as { comment?: JournalComment; error?: string };
      if (!res.ok) {
        setCommentInputs((prev) => ({
          ...prev,
          [entryId]: { ...current, busy: false, msg: data.error ?? 'Gagal mengirim komentar.' },
        }));
        return;
      }

      if (data.comment) {
        setJournals((prev) =>
          prev.map((j) =>
            j.id === entryId ? { ...j, comments: [...(j.comments ?? []), data.comment!] } : j
          )
        );
      }
      setCommentInputs((prev) => ({
        ...prev,
        [entryId]: { author_name: '', content: '', busy: false, msg: 'Komentar tersimpan ✓' },
      }));
    } catch {
      setCommentInputs((prev) => ({
        ...prev,
        [entryId]: { ...current, busy: false, msg: 'Terjadi kesalahan jaringan.' },
      }));
    }
  };

  // Guestbook state
  const [guestbook, setGuestbook] = useState<GuestbookEntry[]>(initialGuestbook);
  const [gbName, setGbName] = useState('');
  const [gbRole, setGbRole] = useState('');
  const [gbMessage, setGbMessage] = useState('');
  const [gbColor, setGbColor] = useState<StickerColor>('yellow');
  const [gbBusy, setGbBusy] = useState(false);
  const [gbStatus, setGbStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleGuestbookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGbBusy(true);
    setGbStatus(null);
    try {
      const res = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: gbName,
          role_or_org: gbRole,
          message: gbMessage,
          sticker_color: gbColor,
        }),
      });
      const data = (await res.json()) as { entry?: GuestbookEntry; error?: string };
      if (!res.ok) {
        setGbStatus({ ok: false, text: data.error ?? 'Gagal menyimpan catatan.' });
      } else if (data.entry) {
        setGuestbook((prev) => [data.entry!, ...prev]);
        setGbName('');
        setGbRole('');
        setGbMessage('');
        setGbStatus({ ok: true, text: 'Sticky note kamu tertempel di dinding! ✓' });
      }
    } catch {
      setGbStatus({ ok: false, text: 'Gagal menghubungi server.' });
    } finally {
      setGbBusy(false);
    }
  };

  // Contact form state
  const [cName, setCName] = useState('');
  const [cEmail, setCEmail] = useState('');
  const [cOrg, setCOrg] = useState('');
  const [cSubject, setCSubject] = useState('Peluang Magang / Kolaborasi');
  const [cMessage, setCMessage] = useState('');
  const [cBusy, setCBusy] = useState(false);
  const [cStatus, setCStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCBusy(true);
    setCStatus(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cName,
          email: cEmail,
          organization: cOrg,
          subject: cSubject,
          message: cMessage,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setCStatus({ ok: false, text: data.error ?? 'Gagal mengirim pesan.' });
      } else {
        setCName('');
        setCEmail('');
        setCOrg('');
        setCMessage('');
        setCStatus({ ok: true, text: data.message ?? 'Pesan terkirim ke Supabase! ✓' });
      }
    } catch {
      setCStatus({ ok: false, text: 'Gagal menghubungi server.' });
    } finally {
      setCBusy(false);
    }
  };

  return (
    <>
      <nav aria-label="Navigasi utama">
        <div className="nav-in">
          <a className="brand" href="#atas">
            yuliana<span className="cursor" aria-hidden="true"></span>
          </a>
          <span className="status">
            <span className="dot" aria-hidden="true"></span>
            {profile.status_text}
          </span>
          <div className="nav-links">
            <a href="#proyek">Proyek</a>
            <a href="#galeri">Galeri</a>
            <a href="#jurnal">Jurnal</a>
            <a href="#bukutamu">Buku Tamu</a>
            <a href="#pengalaman">Pengalaman</a>
            <a href="#skill">Skill</a>
            <a href="#kontak">Kontak</a>
            <Link className="nav-admin" href="/admin">
              Admin
            </Link>
            <button
              id="themeBtn"
              type="button"
              aria-label="Ganti mode gelap/terang"
              onClick={() => setDark((d) => !d)}
            >
              {dark ? '☀' : '☾'}
            </button>
          </div>
        </div>
      </nav>

      <main className="wrap" id="atas">
        {/* HERO */}
        <header className="hero">
          <div>
            <p className="typed" aria-label="Hi, I'm Yuliana">
              <span>{typedText}</span>
              <span className="cursor" aria-hidden="true"></span>
            </p>
            <p className="role">
              calon <span className={`mark ${marksOn ? 'on' : ''}`}>Junior DevOps</span> &amp; Cloud
              Engineer
            </p>

            <p className="lede">
              Mahasiswa Informatika <b>Universitas Internasional Semen Indonesia</b> di Gresik. Aku
              membangun aplikasi web, lalu belajar cara men-deploy dan menjaganya tetap hidup dengan{' '}
              <span className={`mark blue ${marksOn ? 'on' : ''}`}>Linux, Docker, dan AWS</span>.
              Pengalamanku sejauh ini:{' '}
              {badgeExperiences.map((exp) => (
                <button
                  key={exp.id}
                  className="badge"
                  type="button"
                  aria-expanded={activeBadgeKey === exp.badge_key}
                  onClick={() =>
                    setActiveBadgeKey((curr) =>
                      curr === exp.badge_key ? null : exp.badge_key
                    )
                  }
                >
                  <span
                    className="bdot"
                    style={{ background: exp.badge_color ?? '#2e9e4f' }}
                  ></span>
                  {exp.badge_label}
                </button>
              ))}{' '}
              — klik badge-nya buat lihat ceritanya.
            </p>

            {activeBadge && (
              <div className="exp-card open" role="status" aria-live="polite">
                <h3>{activeBadge.title}</h3>
                <span className="per">{activeBadge.badge_period ?? activeBadge.period}</span>
                <p>{activeBadge.description}</p>
              </div>
            )}

            <div className="cta">
              <a className="btn" href="#proyek">
                Lihat Proyek ↓
              </a>
              <a className="btn ghost" href={profile.cv_url} download>
                Download CV (PDF)
              </a>
              <a className="btn ghost" href="#kontak">
                Hubungi Saya
              </a>
            </div>
            <p className="meta">
              📍 Gresik, Jawa Timur &nbsp;·&nbsp; IPK <b>3.74 / 4.00</b> &nbsp;·&nbsp; Informatika
              UISI sejak 2024
            </p>
          </div>

          <figure className="sketch-box">
            <div
              className="sketch-frame"
              onPointerMove={handleSketchMove}
              onPointerLeave={handleSketchLeave}
            >
              <span className="tape" aria-hidden="true"></span>
              <img
                ref={sketchImgRef}
                src={profile.sketch_url}
                alt="Sketsa pensil Yuliana bekerja di depan laptop dengan terminal cloud"
              />
              <figcaption>meja kerjaku, versi sketsa ✎</figcaption>
            </div>
            <div className="stamp" aria-label="Terbuka untuk magang Februari sampai April 2027">
              OPEN TO
              <br />
              INTERNSHIP
              <br />
              FEB–APR 2027
            </div>
          </figure>
        </header>

        {/* BUKTI CEPAT */}
        <section aria-labelledby="bukti">
          <div className="sec-head">
            <h2 id="bukti">Bukti cepat</h2>
            <svg className="scribble" viewBox="0 0 170 8" aria-hidden="true">
              <path d="M2 5 Q 30 1, 60 5 T 118 5 T 168 4" />
            </svg>
            <span className="note">yang paling kuat dulu, bukan semua kegiatan</span>
          </div>
          <div className="notes">
            <div className="note-card">
              <div className="big">PKM-KC</div>
              <p>
                Ketua tim <b>Peduli Donor</b> yang lolos pendanaan, Jul–Nov 2025.
              </p>
            </div>
            <div className="note-card">
              <div className="big">HKI</div>
              <p>Aplikasi Peduli Donor terdaftar hak ciptanya, Oktober 2025.</p>
            </div>
            <div className="note-card">
              <div className="big">2 proyek</div>
              <p>
                Berbayar di <b>Sribu</b>: analisis &amp; visualisasi data, Okt &amp; Des 2025.
              </p>
            </div>
            <div className="note-card">
              <div className="big">AWS ✓</div>
              <p>
                Sertifikat Dicoding <b>Belajar Dasar Cloud &amp; Gen AI di AWS</b>, 2026.
              </p>
            </div>
          </div>
        </section>

        {/* PROYEK */}
        <section id="proyek" aria-labelledby="proyek-h">
          <div className="sec-head">
            <h2 id="proyek-h">Proyek unggulan</h2>
            <svg className="scribble" viewBox="0 0 170 8" aria-hidden="true">
              <path d="M2 5 Q 30 1, 60 5 T 118 5 T 168 4" />
            </svg>
            <span className="note">masalah → peranku → hasilnya</span>
          </div>
          <div className="projects">
            {projects.map((proj) => (
              <article className="proj" key={proj.id}>
                <span className="tape" aria-hidden="true"></span>
                <span className="tag" style={{ color: proj.tag_color }}>
                  {proj.tag}
                </span>
                <h3>{proj.title}</h3>
                {proj.terminal_lines && proj.terminal_lines.length > 0 && (
                  <div className="term" aria-hidden="true">
                    {proj.terminal_lines.map((line, i) => (
                      <React.Fragment key={i}>
                        {line.startsWith('#') ? (
                          <span className="c">{line}</span>
                        ) : line.startsWith('→') ? (
                          <>
                            <span className="y">{line.split(' ').slice(0, 3).join(' ')}</span>{' '}
                            {line.split(' ').slice(3).join(' ')}
                          </>
                        ) : (
                          line
                        )}
                        {i < proj.terminal_lines!.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </div>
                )}
                <p>
                  <InlineMarkup text={proj.description} />
                </p>
                <div className="stack">
                  {proj.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
                <div className="proj-links">
                  {proj.links.map((lnk) =>
                    lnk.external ? (
                      <a
                        key={lnk.label}
                        href={lnk.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {lnk.label}
                      </a>
                    ) : (
                      <a key={lnk.label} href={lnk.href}>
                        {lnk.label}
                      </a>
                    )
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* PENGALAMAN */}
        <section id="pengalaman" aria-labelledby="pengalaman-h">
          <div className="sec-head">
            <h2 id="pengalaman-h">Pengalaman</h2>
            <svg className="scribble" viewBox="0 0 170 8" aria-hidden="true">
              <path d="M2 5 Q 30 1, 60 5 T 118 5 T 168 4" />
            </svg>
            <span className="note">ditulis apa adanya, termasuk yang masih proses</span>
          </div>
          <div className="timeline">
            {experiences.map((exp) => (
              <div className="tl" key={exp.id}>
                <span className="per">{exp.period}</span>
                <h3>{exp.title}</h3>
                <p>{exp.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* SKILL */}
        <section id="skill" aria-labelledby="skill-h">
          <div className="sec-head">
            <h2 id="skill-h">Skill</h2>
            <svg className="scribble" viewBox="0 0 170 8" aria-hidden="true">
              <path d="M2 5 Q 30 1, 60 5 T 118 5 T 168 4" />
            </svg>
            <span className="note">tanpa bar persen — semua ada buktinya di proyek</span>
          </div>
          <div className="skills">
            <div className="skill-box">
              <h3>Cloud &amp; DevOps</h3>
              <ul>
                <li>
                  AWS <small>— EC2, dasar cloud (sertifikat Dicoding)</small>
                </li>
                <li>
                  Linux / Ubuntu <small>— administrasi &amp; command line</small>
                </li>
                <li>
                  Docker <small>— container untuk deployment</small>
                </li>
                <li>
                  Git &amp; GitHub Actions <small>— version control &amp; CI/CD</small>
                </li>
              </ul>
            </div>
            <div className="skill-box">
              <h3>Web Development</h3>
              <ul>
                <li>
                  Laravel <small>— aplikasi web fullstack</small>
                </li>
                <li>
                  Next.js &amp; TypeScript <small>— frontend &amp; API routes</small>
                </li>
                <li>
                  MySQL &amp; Supabase <small>— PostgreSQL, Auth, RLS &amp; Storage</small>
                </li>
                <li>
                  Analisis &amp; visualisasi data <small>— 2 proyek Sribu</small>
                </li>
              </ul>
            </div>
            <div className="skill-box">
              <h3>Sedang Ditempuh</h3>
              <ul>
                <li>
                  Red Hat Academy RH124 <small>— Linux administration</small>
                </li>
                <li>
                  Cisco Cybersecurity Essentials <small>— dasar keamanan</small>
                </li>
                <li>
                  Cisco CyberOps Associate <small>— operasi keamanan</small>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* SERTIFIKAT */}
        <section aria-labelledby="sertifikat-h">
          <div className="sec-head">
            <h2 id="sertifikat-h">Sertifikat &amp; pelatihan</h2>
            <svg className="scribble" viewBox="0 0 170 8" aria-hidden="true">
              <path d="M2 5 Q 30 1, 60 5 T 118 5 T 168 4" />
            </svg>
          </div>
          <div className="certs">
            {certificates.map((cert) => (
              <div className="cert" key={cert.id}>
                <span className={`st ${cert.status}`}>
                  {cert.status === 'done' ? 'SELESAI' : 'PROSES'}
                </span>
                <b>{cert.title}</b>
                <span>{cert.issuer}</span>
              </div>
            ))}
          </div>
        </section>

        {/* GALERI */}
        <section id="galeri" aria-labelledby="galeri-h">
          <div className="sec-head">
            <h2 id="galeri-h">Galeri</h2>
            <svg className="scribble" viewBox="0 0 170 8" aria-hidden="true">
              <path d="M2 5 Q 30 1, 60 5 T 118 5 T 168 4" />
            </svg>
            <span className="note">polaroid bukti visual — klik buat memperbesar</span>
          </div>
          <div className="filters" role="group" aria-label="Filter galeri">
            {(
              [
                ['semua', 'Semua'],
                ['proyek', 'Proyek'],
                ['sertifikat', 'Sertifikat'],
                ['kegiatan', 'Kegiatan'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={galleryFilter === key}
                onClick={() => setGalleryFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="gallery">
            {filteredGallery.map((item) => (
              <button
                key={item.id}
                className="polaroid"
                type="button"
                onClick={() => setLightboxItem(item)}
              >
                <span className="tape" aria-hidden="true"></span>
                <span className="photo">
                  <GalleryArtwork
                    svgKey={item.svg_key}
                    imageUrl={item.image_url}
                    alt={item.title}
                  />
                </span>
                <figcaption>{item.caption}</figcaption>
                <div className="cat">{item.cat_label}</div>
              </button>
            ))}
          </div>
        </section>

        {/* JURNAL MANDIRI */}
        <section id="jurnal" aria-labelledby="jurnal-h">
          <div className="sec-head">
            <h2 id="jurnal-h">Jurnal mandiri</h2>
            <svg className="scribble" viewBox="0 0 170 8" aria-hidden="true">
              <path d="M2 5 Q 30 1, 60 5 T 118 5 T 168 4" />
            </svg>
            <span className="note">tulisanku sendiri — belajar, lalu menjelaskan ulang</span>
          </div>
          <div className="journal">
            {journals.map((entry) => {
              const cState = commentInputs[entry.id] ?? { author_name: '', content: '' };
              const comments = entry.comments ?? [];
              return (
                <article className="entry" key={entry.id}>
                  <span className="tape" aria-hidden="true"></span>
                  <div className="meta-line">
                    <span className={`topic ${entry.topic}`}>{entry.topic_label}</span>
                    <span className="date">{entry.date_label}</span>
                  </div>
                  <h3>{entry.title}</h3>
                  <p>{entry.summary}</p>

                  <div className="entry-actions">
                    <span className="pill-btn" title="Jumlah pembaca">
                      👁 {entry.views_count} dibaca
                    </span>
                    <button
                      type="button"
                      className={`pill-btn ${likedIds[entry.id] ? 'active' : ''}`}
                      onClick={() => handleLikeJournal(entry)}
                    >
                      ♥ {entry.likes_count} apresiasi
                    </button>
                    <span className="pill-btn">💬 {comments.length} komentar</span>
                  </div>

                  <details
                    onToggle={(e) =>
                      handleJournalToggle(entry, (e.target as HTMLDetailsElement).open)
                    }
                  >
                    <summary>Baca ringkasannya &amp; diskusi ↓</summary>
                    <JournalBodyRenderer body={entry.body} />

                    <div className="comments-box">
                      <h4>Catatan &amp; Komentar Pembaca ({comments.length})</h4>
                      {comments.length > 0 && (
                        <div className="comment-list">
                          {comments.map((c) => (
                            <div className="comment-item" key={c.id}>
                              <span className="who">{c.author_name}</span>
                              <span className="when">
                                {new Date(c.created_at).toLocaleDateString('id-ID', {
                                  day: '2-digit',
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </span>
                              <div>{c.content}</div>
                            </div>
                          ))}
                        </div>
                      )}
                      <form
                        className="nb-form"
                        onSubmit={(e) => handleCommentSubmit(e, entry.id)}
                      >
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 2fr auto',
                            gap: 8,
                          }}
                        >
                          <input
                            className="nb-input"
                            placeholder="Namamu"
                            value={cState.author_name}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({
                                ...prev,
                                [entry.id]: { ...cState, author_name: e.target.value },
                              }))
                            }
                            required
                          />
                          <input
                            className="nb-input"
                            placeholder="Tulis pertanyaan atau tanggapan..."
                            value={cState.content}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({
                                ...prev,
                                [entry.id]: { ...cState, content: e.target.value },
                              }))
                            }
                            required
                          />
                          <button
                            type="submit"
                            className="btn sm"
                            disabled={Boolean(cState.busy)}
                          >
                            {cState.busy ? '...' : 'Kirim'}
                          </button>
                        </div>
                        {cState.msg && <div className="nb-feedback ok">{cState.msg}</div>}
                      </form>
                    </div>
                  </details>
                </article>
              );
            })}
          </div>
        </section>

        {/* BUKU TAMU */}
        <section id="bukutamu" aria-labelledby="bukutamu-h">
          <div className="sec-head">
            <h2 id="bukutamu-h">Buku tamu</h2>
            <svg className="scribble" viewBox="0 0 170 8" aria-hidden="true">
              <path d="M2 5 Q 30 1, 60 5 T 118 5 T 168 4" />
            </svg>
            <span className="note">tinggalkan sticky note buat Yuliana</span>
          </div>

          <div className="nb-grid">
            <div className="nb-card">
              <span className="tape" aria-hidden="true"></span>
              <h3 style={{ marginTop: 0 }}>Tempel catatanmu</h3>
              <form className="nb-form" onSubmit={handleGuestbookSubmit}>
                <label>
                  Nama
                  <input
                    className="nb-input"
                    placeholder="mis. Budi Santoso"
                    value={gbName}
                    onChange={(e) => setGbName(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Asal / Peran (opsional)
                  <input
                    className="nb-input"
                    placeholder="mis. Tech Recruiter / Teman UISI"
                    value={gbRole}
                    onChange={(e) => setGbRole(e.target.value)}
                  />
                </label>
                <label>
                  Warna Sticky Note
                  <select
                    className="nb-select"
                    value={gbColor}
                    onChange={(e) => setGbColor(e.target.value as StickerColor)}
                  >
                    <option value="yellow">Kuning Stabilo</option>
                    <option value="pink">Merah Muda</option>
                    <option value="green">Hijau Mint</option>
                    <option value="blue">Biru Langit</option>
                  </select>
                </label>
                <label>
                  Pesan singkat
                  <textarea
                    className="nb-textarea"
                    placeholder="Sapaan, feedback portofolio, atau semangat belajar..."
                    value={gbMessage}
                    onChange={(e) => setGbMessage(e.target.value)}
                    required
                  />
                </label>
                <button className="btn" type="submit" disabled={gbBusy}>
                  {gbBusy ? 'Menyimpan ke Supabase...' : 'Tempel Sticky Note ✎'}
                </button>
                {gbStatus && (
                  <div className={`nb-feedback ${gbStatus.ok ? 'ok' : 'err'}`}>
                    {gbStatus.text}
                  </div>
                )}
              </form>
            </div>

            <div className="guestbook-wall">
              {guestbook.map((item) => (
                <div className={`note-card ${item.sticker_color}`} key={item.id}>
                  <div style={{ fontWeight: 800, fontSize: 16 }}>{item.name}</div>
                  {item.role_or_org && (
                    <div style={{ fontSize: 13, color: '#55493a' }}>{item.role_or_org}</div>
                  )}
                  <p>{item.message}</p>
                  <div className="gb-meta">
                    {new Date(item.created_at).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* KONTAK */}
        <section id="kontak" aria-labelledby="kontak-h">
          <div className="contact">
            <span className="tape" aria-hidden="true"></span>
            <h2 id="kontak-h">
              Yuk, ngobrol!{' '}
              <span className={`mark pink ${marksOn ? 'on' : ''}`}>Magang Feb–Apr 2027</span>{' '}
              terbuka.
            </h2>
            <p>
              Aku mencari kesempatan magang <b>Junior DevOps / Cloud / IT</b> mulai Februari 2027
              (remote atau area Gresik–Surabaya), sambil tetap kuliah. Kamu bisa kirim pesan
              langsung lewat formulir di bawah (tersimpan aman ke database Supabase) atau
              menghubungiku lewat LinkedIn dan GitHub.
            </p>

            <div className="nb-grid" style={{ marginBottom: 22 }}>
              <form className="nb-form" onSubmit={handleContactSubmit}>
                <label>
                  Nama Lengkap
                  <input
                    className="nb-input"
                    placeholder="Nama kamu atau tim rekrutmen"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Email Balasan
                  <input
                    type="email"
                    className="nb-input"
                    placeholder="nama@perusahaan.com"
                    value={cEmail}
                    onChange={(e) => setCEmail(e.target.value)}
                    required
                  />
                </label>
                <label>
                  Perusahaan / Instansi (opsional)
                  <input
                    className="nb-input"
                    placeholder="PT / Startup / Komunitas"
                    value={cOrg}
                    onChange={(e) => setCOrg(e.target.value)}
                  />
                </label>
                <label>
                  Topik
                  <select
                    className="nb-select"
                    value={cSubject}
                    onChange={(e) => setCSubject(e.target.value)}
                  >
                    <option value="Peluang Magang / Internship">Peluang Magang / Internship</option>
                    <option value="Kolaborasi Proyek">Kolaborasi Proyek</option>
                    <option value="Freelance Data / Web">Freelance Data / Web</option>
                    <option value="Lainnya">Lainnya</option>
                  </select>
                </label>
                <label>
                  Pesan
                  <textarea
                    className="nb-textarea"
                    placeholder="Ceritakan singkat kebutuhan tim atau informasi magangnya..."
                    value={cMessage}
                    onChange={(e) => setCMessage(e.target.value)}
                    required
                  />
                </label>
                <button className="btn" type="submit" disabled={cBusy}>
                  {cBusy ? 'Mengirim pesan...' : 'Kirim Pesan Langsung ✉'}
                </button>
                {cStatus && (
                  <div className={`nb-feedback ${cStatus.ok ? 'ok' : 'err'}`}>{cStatus.text}</div>
                )}
              </form>

              <div>
                <h3 style={{ marginTop: 0 }}>Tautan Cepat &amp; Berkas</h3>
                <p style={{ marginBottom: 14 }}>
                  Pesan yang dikirim melalui form di samping akan masuk ke inbox{' '}
                  <b>Dashboard Admin</b> milik Yuliana dan dilindungi Row Level Security (RLS)
                  Supabase sehingga tidak bisa dibaca publik.
                </p>
                <div className="cta">
                  <a
                    className="btn"
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn ↗
                  </a>
                  <a
                    className="btn ghost"
                    href={profile.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub ↗
                  </a>
                  <a className="btn ghost" href={profile.cv_url} download>
                    Download CV (PDF)
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer>
          <span className="hand">— ditulis &amp; di-deploy oleh Yuliana ✎</span>
          <span>Gresik, Indonesia · Informatika UISI</span>
          <span className="status-pill">
            {supabaseConfigured
              ? 'Backend: Supabase PostgreSQL + Auth + Storage ✓'
              : 'Mode Preview Lokal (siapkan .env.local untuk aktifkan Supabase)'}
          </span>
        </footer>
      </main>

      {/* Lightbox Polaroid */}
      <div
        className={`lightbox ${lightboxItem ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="lbTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) setLightboxItem(null);
        }}
      >
        {lightboxItem && (
          <div className="lb-card">
            <span className="tape" aria-hidden="true"></span>
            <button
              className="lb-close"
              type="button"
              aria-label="Tutup"
              onClick={() => setLightboxItem(null)}
            >
              ✕
            </button>
            <div className="photo">
              <GalleryArtwork
                svgKey={lightboxItem.svg_key}
                imageUrl={lightboxItem.image_url}
                alt={lightboxItem.title}
              />
            </div>
            <h3 id="lbTitle">{lightboxItem.title}</h3>
            <p>{lightboxItem.description}</p>
          </div>
        )}
      </div>
    </>
  );
}
