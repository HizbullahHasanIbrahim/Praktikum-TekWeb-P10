import { useRef, useState } from 'react';
import { renderStaggerWords, runScopedViewTransition } from './motionUtils';

const bioParagraphs = [
  {
    id: 'intro',
    text: 'Saya Hizbullah Hasan Ibrahim, mahasiswa S1 Sistem Informasi di Universitas Ahmad Dahlan sekaligus alumnus jurusan Rekayasa Perangkat Lunak (RPL) SMK N 1 Bantul.',
    lead: true,
  },
  {
    id: 'focus',
    text: 'Ketertarikan saya di pengembangan web berawal dari kebiasaan menerjemahkan rancangan UI/UX di Figma menjadi aplikasi browser yang bisa langsung dipakai mulai dari ruang kerja kolaboratif, manajemen tugas multi-tampilan, hingga simulasi 3D interaktif.',
    lead: false,
  },
  {
    id: 'stack',
    text: 'Sehari-hari saya membangun sisi antarmuka memakai React, Next.js, TypeScript, Tailwind CSS, dan Three.js, sembari mendalami pengembangan back-end serta pengelolaan basis data menggunakan PHP, Laravel, Node.js, dan MySQL.',
    lead: false,
  },
];

const educationList = [
  {
    id: 'uad',
    label: 'Pendidikan saat ini',
    value: 'S1 Sistem Informasi, Universitas Ahmad Dahlan',
  },
  {
    id: 'smk',
    label: 'Latar belakang',
    value: 'Rekayasa Perangkat Lunak, SMK N 1 Bantul',
  },
];

const skillCategories = ['Semua', 'Front-End & UI', 'Back-End & DB', 'Desain & Tools'];

const skills = [
  { name: 'HTML5', category: 'Front-End & UI' },
  { name: 'CSS3', category: 'Front-End & UI' },
  { name: 'JavaScript', category: 'Front-End & UI' },
  { name: 'TypeScript', category: 'Front-End & UI' },
  { name: 'Tailwind CSS', category: 'Front-End & UI' },
  { name: 'React', category: 'Front-End & UI' },
  { name: 'Next.js', category: 'Front-End & UI' },
  { name: 'Vite', category: 'Front-End & UI' },
  { name: 'Astro', category: 'Front-End & UI' },
  { name: 'PHP', category: 'Back-End & DB' },
  { name: 'Laravel', category: 'Back-End & DB' },
  { name: 'Node.js', category: 'Back-End & DB' },
  { name: 'MySQL', category: 'Back-End & DB' },
  { name: 'Figma', category: 'Desain & Tools' },
  { name: 'Git', category: 'Desain & Tools' },
];

export default function About({ onNavigate }) {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const allChipRef = useRef(null);

  const filteredSkills =
    activeCategory === 'Semua'
      ? skills
      : skills.filter((skill) => skill.category === activeCategory);

  function handleCategorySelect(category) {
    if (category === activeCategory) return;
    runScopedViewTransition('skills', () => setActiveCategory(category));
  }

  function handleResetCategory() {
    runScopedViewTransition(
      'skills',
      () => setActiveCategory('Semua'),
      () => allChipRef.current?.focus()
    );
  }

  return (
    <section id="tentang" className="section page-view about-view">
      <div className="container">
        {/* Heading Block: Two-Tone Headline */}
        <div className="section-heading">
          <h1 className="section-headline">
            <span className="sr-only">Membangun Web dengan Fokus Antarmuka</span>
            <span aria-hidden="true">
              {renderStaggerWords('Membangun Web dengan', 0)}{' '}
              <span className="headline-accent marker-highlight">
                {renderStaggerWords('Fokus Antarmuka', 3)}
              </span>
            </span>
          </h1>

          <p className="section-intro page-stagger" style={{ '--step': 0 }}>
            Menjembatani rancangan desain di Figma dengan kode front-end yang responsif dan siap dijalankan langsung di browser.
          </p>
        </div>

        {/* Dua Kolom: Kiri Bio + Pendidikan, Kanan Tray Card Skills */}
        <div className="about-grid">
          <div className="about-bio-col page-stagger" style={{ '--step': 1 }}>
            <div className="bio-paragraphs">
              {bioParagraphs.map((item) => (
                <p
                  key={item.id}
                  className={item.lead ? 'bio-lead' : 'bio-body'}
                >
                  {item.text}
                </p>
              ))}
            </div>

            <div className="card-tray education-tray">
              <dl className="card card-wash education-card">
                {educationList.map((edu) => (
                  <div key={edu.id} className="education-item">
                    <dt className="education-label">{edu.label}</dt>
                    <dd className="education-value">{edu.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="about-skills-col page-stagger" style={{ '--step': 2 }}>
            <div className="card-tray">
              <div className="card card-wash skills-card">
                <div className="skills-header">
                  <div className="skills-title-group">
                    <span className="icon-tile" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="7 6 3 10 7 14" />
                        <polyline points="13 6 17 10 13 14" />
                        <line x1="11" y1="4" x2="9" y2="16" />
                      </svg>
                    </span>
                    <h2 className="card-title">Daftar Keahlian</h2>
                  </div>

                  <span className="meta-tag tabular-nums">
                    {filteredSkills.length} item
                  </span>
                </div>

                {/* Filter Chips Kategori */}
                <div className="chip-tray" role="group" aria-label="Filter kategori keahlian">
                  {skillCategories.map((category) => {
                    const isSelected = activeCategory === category;
                    return (
                      <button
                        key={category}
                        ref={category === 'Semua' ? allChipRef : undefined}
                        type="button"
                        className={`filter-chip ${isSelected ? 'is-selected' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => handleCategorySelect(category)}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                {/* Daftar Skills dengan .map() dan key unik */}
                <ul className="skills-list">
                  {filteredSkills.map((skill) => (
                    <li key={skill.name} className="skill-badge">
                      {skill.name}
                    </li>
                  ))}
                </ul>

                {/* Conditional Rendering && saat filter aktif */}
                {activeCategory !== 'Semua' && (
                  <div className="skills-filter-note">
                    <span>Menampilkan kategori {activeCategory}.</span>
                    <button
                      type="button"
                      className="text-reset-btn"
                      onClick={handleResetCategory}
                    >
                      Tampilkan semua
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <nav className="page-footer-nav page-stagger" style={{ '--step': 3 }} aria-label="Navigasi antar halaman">
          <a
            href="#home"
            className="page-nav-link page-nav-prev"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('home');
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 8H3M7 4 3 8l4 4" />
            </svg>
            <span>Beranda</span>
          </a>

          <a
            href="#proyek"
            className="page-nav-link page-nav-next"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('proyek');
            }}
          >
            <span>Lanjut ke Proyek</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </a>
        </nav>
      </div>
    </section>
  );
}
