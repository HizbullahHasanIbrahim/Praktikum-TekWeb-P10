import { useCallback, useEffect, useRef, useState } from 'react';
import { renderStaggerWords, runScopedViewTransition } from './motionUtils';
import {
  GITHUB_URL,
  GITHUB_USERNAME,
  skillCategories,
  skills,
} from './profileData';

function toSkillVtName(name) {
  return `skill-${name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`;
}

function ThemedWidgetImage({ alt, url, onError, onLoad }) {
  const [displayedUrl, setDisplayedUrl] = useState(url);
  const [incomingUrl, setIncomingUrl] = useState('');
  const [incomingReady, setIncomingReady] = useState(false);
  const requestedUrlRef = useRef(url);

  useEffect(() => {
    requestedUrlRef.current = url;
  }, [url]);

  useEffect(() => {
    if (url === displayedUrl || url === incomingUrl) return undefined;

    let cancelled = false;
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (!cancelled && requestedUrlRef.current === url) {
        setIncomingReady(false);
        setIncomingUrl(url);
      }
    };
    image.onerror = () => {
      if (!cancelled && requestedUrlRef.current === url) {
        onError(url);
      }
    };
    image.src = url;

    return () => {
      cancelled = true;
      image.onload = null;
      image.onerror = null;
    };
  }, [displayedUrl, incomingUrl, onError, url]);

  useEffect(() => {
    if (!incomingUrl || !incomingReady) return undefined;

    const timer = window.setTimeout(() => {
      if (requestedUrlRef.current === incomingUrl) {
        setDisplayedUrl(incomingUrl);
      }
      setIncomingUrl('');
      setIncomingReady(false);
    }, 240);

    return () => window.clearTimeout(timer);
  }, [incomingReady, incomingUrl]);

  return (
    <div className="stat-image-stack">
      <img
        src={displayedUrl}
        alt={alt}
        decoding="async"
        className="stat-img"
        onLoad={onLoad}
        onError={() => onError(displayedUrl)}
      />
      {incomingUrl && (
        <img
          src={incomingUrl}
          alt=""
          aria-hidden="true"
          decoding="async"
          className={`stat-img stat-img-next ${incomingReady ? 'is-visible' : ''}`}
          onLoad={() => {
            onLoad();
            if (requestedUrlRef.current === incomingUrl) {
              setIncomingReady(true);
            }
          }}
          onError={() => onError(incomingUrl)}
        />
      )}
    </div>
  );
}

function buildGithubWidgets(theme) {
  const isDark = theme === 'dark';

  const topLangsUrl = isDark
    ? `https://github-readme-stats.shion.dev/api/top-langs/?username=${GITHUB_USERNAME}&include_all_commits=true&count_private=true&layout=compact&bg_color=111A2E&title_color=EEF2F8&text_color=9AA7BD&hide_border=true`
    : `https://github-readme-stats.shion.dev/api/top-langs/?username=${GITHUB_USERNAME}&include_all_commits=true&count_private=true&layout=compact&bg_color=FFFFFF&title_color=0B1220&text_color=5A6475&hide_border=true`;

  const overviewUrl = isDark
    ? `https://github-readme-stats.shion.dev/api?username=${GITHUB_USERNAME}&show_icons=true&include_all_commits=true&count_private=true&hide_border=true&bg_color=111A2E&title_color=EEF2F8&text_color=9AA7BD&icon_color=60A5FA&ring_color=60A5FA`
    : `https://github-readme-stats.shion.dev/api?username=${GITHUB_USERNAME}&show_icons=true&include_all_commits=true&count_private=true&hide_border=true&bg_color=FFFFFF&title_color=0B1220&text_color=5A6475&icon_color=1257E3&ring_color=1257E3`;

  const streakUrl = isDark
    ? `https://streak-stats.demolab.com/?user=${GITHUB_USERNAME}&background=111A2E&border=243452&stroke=243452&ring=60A5FA&fire=60A5FA&currStreakNum=EEF2F8&sideNums=EEF2F8&currStreakLabel=60A5FA&sideLabels=9AA7BD&dates=9AA7BD&hide_border=true`
    : `https://streak-stats.demolab.com/?user=${GITHUB_USERNAME}&background=FFFFFF&border=E2E8F0&stroke=E2E8F0&ring=1257E3&fire=1257E3&currStreakNum=0B1220&sideNums=0B1220&currStreakLabel=1257E3&sideLabels=5A6475&dates=5A6475&hide_border=true`;

  const activityUrl = isDark
    ? `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${GITHUB_USERNAME}/output/github-contribution-grid-snake-dark.svg`
    : `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${GITHUB_USERNAME}/output/github-contribution-grid-snake.svg`;

  return [
    {
      id: 'top-langs',
      bentoClass: 'bento-langs',
      mediaClass: 'stat-media-compact',
      step: 1,
      title: 'Bahasa Utama',
      tag: 'Top Languages',
      alt: `Distribusi bahasa pemrograman teratas ${GITHUB_USERNAME} di GitHub`,
      url: topLangsUrl,
      icon: (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 2a8 8 0 1 0 8 8h-8V2Z" />
          <path d="M12.5 2.4A8 8 0 0 1 17.6 7.5H12.5V2.4Z" />
        </svg>
      ),
    },
    {
      id: 'overview',
      bentoClass: 'bento-overview',
      mediaClass: 'stat-media-standard',
      step: 2,
      title: 'Ringkasan GitHub',
      tag: 'Overview',
      alt: `Statistik ringkasan kontribusi dan bintang GitHub ${GITHUB_USERNAME}`,
      url: overviewUrl,
      icon: (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 16h14" />
          <path d="M5 16V9" />
          <path d="M10 16V5" />
          <path d="M15 16v-4" />
        </svg>
      ),
    },
    {
      id: 'streak',
      bentoClass: 'bento-streak',
      mediaClass: 'stat-media-standard',
      step: 2,
      title: 'Konsistensi Commit',
      tag: 'Streak',
      alt: `Grafik streak kontribusi GitHub ${GITHUB_USERNAME}`,
      url: streakUrl,
      icon: (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10.5 2.5c.4 3-2.5 4.4-2.5 7 0 1.4 1 2.5 2.4 2.5 1.8 0 3.1-1.6 3.1-3.6 1.5 1.3 2.5 3.1 2.5 5.1A6 6 0 1 1 4 13.5c0-3.1 2.3-6 4.4-8.2.7-.7 1.4-1.7 2.1-2.8Z" />
        </svg>
      ),
    },
    {
      id: 'activity',
      bentoClass: 'bento-activity',
      mediaClass: 'stat-media-wide',
      step: 3,
      title: 'Grafik Kontribusi',
      tag: 'Contribution Grid',
      alt: `Animasi grid kontribusi GitHub ${GITHUB_USERNAME}`,
      url: activityUrl,
      icon: (
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="2.5 14 7 9.5 10.5 12.5 17.5 5.5" />
          <polyline points="13 5.5 17.5 5.5 17.5 10" />
        </svg>
      ),
    },
  ];
}

export default function Skills({ onNavigate, theme = 'light' }) {
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [hasFiltered, setHasFiltered] = useState(false);
  const [failedUrls, setFailedUrls] = useState({});
  const [loadedWidgets, setLoadedWidgets] = useState({});
  const allChipRef = useRef(null);

  const filteredSkills =
    activeCategory === 'Semua'
      ? skills
      : skills.filter((skill) => skill.category === activeCategory);

  const githubWidgets = buildGithubWidgets(theme);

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

  const markWidgetFailed = useCallback((url) => {
    setFailedUrls((prev) => (prev[url] ? prev : { ...prev, [url]: true }));
  }, []);

  const markWidgetLoaded = useCallback((widgetId) => {
    setLoadedWidgets((prev) =>
      prev[widgetId] ? prev : { ...prev, [widgetId]: true }
    );
  }, []);

  return (
    <section id="keahlian" className="section page-view skills-view">
      <div className="container">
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

          <p className="section-intro text-focus-reveal" style={{ '--text-step': 0 }}>
            Perangkat front-end, back-end, dan rekam jejak kontribusi GitHub yang terus diperbarui.
          </p>
        </div>

        {/* Bento Grid 12 Kolom: Daftar Keahlian + 4 Widget GitHub */}
        <div className="skills-bento">
          {/* Slot 1: Daftar Keahlian Interaktif (span 7) */}
          <div className="card-tray bento-skills page-stagger" style={{ '--step': 1 }}>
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

              <ul className="skills-list">
                {filteredSkills.map((skill, idx) => (
                  <li
                    key={skill.name}
                    className={`skill-badge ${hasFiltered ? '' : 'skill-ripple-in'}`}
                    style={{
                      '--vt-skill': toSkillVtName(skill.name),
                      ...(hasFiltered ? {} : { '--badge-index': idx }),
                    }}
                  >
                    {skill.name}
                  </li>
                ))}
              </ul>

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

          {/* Slot 2–5: Top Languages, Overview Stats, Streak, & Activity Graph */}
          {githubWidgets.map((widget) => {
            const isFailed =
              Boolean(failedUrls[widget.url]) && !loadedWidgets[widget.id];
            return (
              <div
                key={widget.id}
                className={`card-tray ${widget.bentoClass} page-stagger`}
                style={{ '--step': widget.step }}
              >
                <article className="card card-wash stat-card">
                  <div className="stat-card-header">
                    <div className="skills-title-group">
                      <span className="icon-tile" aria-hidden="true">
                        {widget.icon}
                      </span>
                      <h2 className="card-title">{widget.title}</h2>
                    </div>

                    <span className="meta-tag">{widget.tag}</span>
                  </div>

                  <div className={`stat-media ${widget.mediaClass}`}>
                    {!isFailed ? (
                      <ThemedWidgetImage
                        alt={widget.alt}
                        url={widget.url}
                        onError={markWidgetFailed}
                        onLoad={() => markWidgetLoaded(widget.id)}
                      />
                    ) : (
                      <div className="stat-fallback">
                        <p className="stat-fallback-text">
                          Widget {widget.title.toLowerCase()} sedang tidak dapat dimuat dari layanan eksternal.
                        </p>
                        <a
                          href={GITHUB_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary stat-fallback-link"
                        >
                          Buka GitHub @{GITHUB_USERNAME}
                        </a>
                      </div>
                    )}
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        <nav className="page-footer-nav page-stagger" style={{ '--step': 4 }} aria-label="Navigasi antar halaman">
          <a
            href="#tentang"
            className="page-nav-link page-nav-prev"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('tentang', { entryEdge: 'end' });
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
