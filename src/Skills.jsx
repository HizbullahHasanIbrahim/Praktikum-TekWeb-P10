import { useRef, useState } from 'react';
import { renderStaggerWords, runScopedViewTransition } from './motionUtils';
import {
  GITHUB_URL,
  GITHUB_USERNAME,
  coreSkills,
  skillCategories,
  skills,
} from './profileData';

const coreSkillSet = new Set(coreSkills);

function toSkillVtName(name) {
  return `skill-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

const githubStatCards = [
  {
    id: 'streak',
    title: 'GitHub Streak',
    tag: `@${GITHUB_USERNAME}`,
    src: `https://streak-stats.demolab.com/?user=${GITHUB_USERNAME}&background=FFFFFF&border=E2E8F0&stroke=E2E8F0&ring=1257E3&fire=1257E3&currStreakNum=0B1220&sideNums=0B1220&currStreakLabel=1257E3&sideLabels=5A6475&dates=5A6475&hide_border=true`,
    alt: `Statistik streak kontribusi GitHub untuk ${GITHUB_USERNAME}`,
    width: 495,
    height: 195,
    fallbackText: 'Statistik streak kontribusi GitHub sedang tidak dapat dimuat saat ini.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M10.8 2.5 5.5 11h4.2l-.5 6.5 5.3-8.5h-4.2l.5-6.5Z" />
      </svg>
    ),
  },
  {
    id: 'top-langs',
    title: 'Top Languages',
    tag: 'Semua Commit',
    src: `https://github-readme-stats.shion.dev/api/top-langs/?username=${GITHUB_USERNAME}&include_all_commits=true&count_private=true&layout=compact&bg_color=FFFFFF&title_color=0B1220&text_color=5A6475&hide_border=true`,
    alt: `Ringkasan bahasa pemrograman teratas di GitHub untuk ${GITHUB_USERNAME}`,
    width: 495,
    height: 195,
    fallbackText: 'Ringkasan bahasa pemrograman GitHub sedang tidak dapat dimuat saat ini.',
    icon: (
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="10" width="3.5" height="7" rx="1" />
        <rect x="8.25" y="6" width="3.5" height="11" rx="1" />
        <rect x="13.5" y="3" width="3.5" height="14" rx="1" />
      </svg>
    ),
  },
];

export default function Skills({ onNavigate }) {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [hasFiltered, setHasFiltered] = useState(false);
  const [failedStats, setFailedStats] = useState({});
  const allChipRef = useRef(null);

  const filteredSkills =
    activeCategory === 'Semua'
      ? skills
      : skills.filter((skill) => skill.category === activeCategory);

  function handleCategorySelect(category) {
    if (category === activeCategory) return;
    runScopedViewTransition('skills', () => {
      setHasFiltered(true);
      setActiveCategory(category);
    });
  }

  function handleResetCategory() {
    runScopedViewTransition(
      'skills',
      () => {
        setHasFiltered(true);
        setActiveCategory('Semua');
      },
      () => allChipRef.current?.focus()
    );
  }

  function markStatFailed(statId) {
    setFailedStats((prev) => (prev[statId] ? prev : { ...prev, [statId]: true }));
  }

  return (
    <section id="keahlian" className="section page-view skills-view">
      <div className="container">
        {/* Heading Block: Two-Tone Headline */}
        <div className="section-heading">
          <h1 className="section-headline">
            <span className="sr-only">Keahlian Teknis &amp; Aktivitas Kode</span>
            <span aria-hidden="true">
              {renderStaggerWords('Keahlian Teknis &', 0)}{' '}
              <span className="headline-accent marker-highlight">
                {renderStaggerWords('Aktivitas Kode', 3)}
              </span>
            </span>
          </h1>

          
        </div>

        <div className="skills-stack">
          {/* Bagian 1: Kartu Keahlian Interaktif */}
          <div className="card-tray page-stagger" style={{ '--step': 1 }}>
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
                      {isSelected && <span className="chip-active-pill" aria-hidden="true" />}
                      <span className="chip-label">{category}</span>
                    </button>
                  );
                })}
              </div>

              {/* Daftar Skills dengan .map() dan key unik */}
              <ul className="skills-list">
                {filteredSkills.map((skill, idx) => (
                  <li
                    key={skill.name}
                    className={`skill-badge ${coreSkillSet.has(skill.name) ? 'is-core' : ''} ${hasFiltered ? '' : 'skill-ripple-in'}`.trim()}
                    style={{
                      '--vt-skill': toSkillVtName(skill.name),
                      ...(hasFiltered ? {} : { '--badge-index': idx }),
                    }}
                  >
                    {skill.name}
                  </li>
                ))}
              </ul>

              {activeCategory !== 'Semua' ? (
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
              ) : (
                <div className="skills-filter-note">
                  <span>Fokus inti termasuk {coreSkills.join(', ')}.</span>
                </div>
              )}
            </div>
          </div>

          {/* Bagian 2: Kartu Statistik GitHub (CSS Grid 2 Kolom) */}
          <div className="github-stats-grid page-stagger" style={{ '--step': 2 }}>
            {githubStatCards.map((stat) => {
              const hasFailed = Boolean(failedStats[stat.id]);
              return (
                <div key={stat.id} className="card-tray">
                  <article className="card card-wash stat-card">
                    <div className="stat-card-header">
                      <div className="skills-title-group">
                        <span className="icon-tile" aria-hidden="true">
                          {stat.icon}
                        </span>
                        <h2 className="card-title">{stat.title}</h2>
                      </div>

                      <span className="meta-tag">{stat.tag}</span>
                    </div>

                    <div className="stat-media">
                      {!hasFailed ? (
                        <img
                          src={stat.src}
                          alt={stat.alt}
                          width={stat.width}
                          height={stat.height}
                          loading="lazy"
                          decoding="async"
                          className="stat-img"
                          onError={() => markStatFailed(stat.id)}
                        />
                      ) : (
                        <div className="stat-fallback" role="status">
                          <p className="stat-fallback-text">{stat.fallbackText}</p>
                          <a
                            href={GITHUB_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-secondary stat-fallback-link"
                          >
                            Buka Profil GitHub
                          </a>
                        </div>
                      )}
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>

        <nav className="page-footer-nav page-stagger" style={{ '--step': 3 }} aria-label="Navigasi antar halaman">
          <a
            href="#tentang"
            className="page-nav-link page-nav-prev"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('tentang');
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 8H3M7 4 3 8l4 4" />
            </svg>
            <span>Tentang</span>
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
