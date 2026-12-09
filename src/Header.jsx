import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { renderStaggerWords, usePointerDepth } from './motionUtils';
import { profile } from './profileData';

const navLinks = [
  { id: 'home', label: 'Beranda', href: '#home' },
  { id: 'tentang', label: 'Tentang', href: '#tentang' },
  { id: 'keahlian', label: 'Keahlian', href: '#keahlian' },
  { id: 'proyek', label: 'Proyek', href: '#proyek' },
];

export default function Header({
  activePage,
  onNavigate,
  mainRef,
  theme = 'light',
  onToggleTheme,
}) {
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [prevActivePage, setPrevActivePage] = useState(activePage);
  const [isScrolled, setIsScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 8
  );
  const menuButtonRef = useRef(null);
  const navWrapRef = useRef(null);
  const navPillGroupRef = useRef(null);
  const navIndicatorRef = useRef(null);
  const navItemRefs = useRef({});
  const hasNavIndicatorRef = useRef(false);
  const activePageRef = useRef(activePage);
  const syncNavIndicatorRef = useRef(null);
  const observedNavSizeRef = useRef(null);
  const skyHeaderRef = useRef(null);
  usePointerDepth(skyHeaderRef, activePage === 'home');

  if (prevActivePage !== activePage) {
    setPrevActivePage(activePage);
    if (menuOpen) {
      setMenuOpen(false);
    }
  }

  const syncNavIndicator = useCallback((pageId, immediate = false) => {
    const indicatorEl = navIndicatorRef.current;
    if (!indicatorEl) return;

    const targetLink = navItemRefs.current[pageId];
    if (!targetLink || targetLink.offsetWidth === 0) {
      indicatorEl.style.opacity = '0';
      hasNavIndicatorRef.current = false;
      return;
    }

    const nextLeft = targetLink.offsetLeft;
    const nextWidth = targetLink.offsetWidth;
    const shouldSnap = immediate || !hasNavIndicatorRef.current;

    if (shouldSnap) {
      indicatorEl.style.transition = 'none';
    }

    indicatorEl.style.width = `${nextWidth}px`;
    indicatorEl.style.transform = `translate3d(${nextLeft}px, 0, 0)`;

    if (shouldSnap) {
      // Force reflow so snapping position/width does not animate from previous/hidden state
      void indicatorEl.offsetWidth;
      indicatorEl.style.transition = '';
    }

    indicatorEl.style.opacity = '1';
    hasNavIndicatorRef.current = true;
  }, []);

  useLayoutEffect(() => {
    activePageRef.current = activePage;
    syncNavIndicatorRef.current = syncNavIndicator;
    syncNavIndicator(activePage);
  }, [activePage, syncNavIndicator]);

  useEffect(() => {
    const groupEl = navPillGroupRef.current;
    if (!groupEl) return undefined;

    let isMounted = true;

    const handleContainerResize = () => {
      const nextSize = {
        width: groupEl.clientWidth,
        height: groupEl.clientHeight,
      };
      const previousSize = observedNavSizeRef.current;
      observedNavSizeRef.current = nextSize;

      if (
        previousSize &&
        (previousSize.width !== nextSize.width ||
          previousSize.height !== nextSize.height)
      ) {
        syncNavIndicatorRef.current?.(activePageRef.current, true);
      }
    };

    const resizeObserver =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(handleContainerResize)
        : null;

    resizeObserver?.observe(groupEl);
    window.addEventListener('resize', handleContainerResize);
    document.fonts?.ready?.then(() => {
      if (isMounted) {
        handleContainerResize();
      }
    });

    return () => {
      isMounted = false;
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleContainerResize);
    };
  }, []);

  const firstNameWords = profile.firstName.split(' ');
  const fullName = `${profile.firstName} ${profile.lastName}`;
  const displayChars = Array.from(profile.displayWord || profile.brand);
  const hasPhoto = Boolean(profile.photoUrl) && !imgError;
  const isGlassNav = activePage !== 'home' || isScrolled;
  const isDark = theme === 'dark';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };

    const frameId = window.requestAnimationFrame(handleScroll);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 768px)');
    const handleViewportChange = (event) => {
      if (event.matches) {
        setMenuOpen(false);
      }
    };

    desktopQuery.addEventListener('change', handleViewportChange);
    return () => {
      desktopQuery.removeEventListener('change', handleViewportChange);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const handlePointerDownOutside = (event) => {
      if (navWrapRef.current && !navWrapRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDownOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDownOutside);
    };
  }, [menuOpen]);

  function handleSkipToMain(event) {
    event.preventDefault();
    const target = mainRef?.current || document.getElementById('main-content');
    target?.focus();
  }

  function handleNavClick(event, targetId, fromMobile = false) {
    event.preventDefault();
    if (fromMobile) {
      setMenuOpen(false);
      if (targetId === activePage) {
        menuButtonRef.current?.focus({ preventScroll: true });
        return;
      }
    }
    onNavigate(targetId);
  }

  return (
    <>
      <a href="#main-content" className="skip-link" onClick={handleSkipToMain}>
        Lewati ke konten utama
      </a>

      <header
        ref={navWrapRef}
        className={`floating-nav-wrap ${isGlassNav ? 'is-scrolled' : ''}`}
      >
        <nav className="top-nav" aria-label="Navigasi utama">
          <a
            href="#home"
            className="brand-link"
            aria-label={fullName}
            onClick={(event) => handleNavClick(event, 'home')}
          >
            <span className="brand-ring" aria-hidden="true" />
            <span className="brand-text">{profile.brand}</span>
          </a>

          <ul ref={navPillGroupRef} className="nav-pill-group">
            <li ref={navIndicatorRef} className="nav-pill-indicator" aria-hidden="true" />
            {navLinks.map((item) => {
              const isCurrent = activePage === item.id;
              return (
                <li key={item.id}>
                  <a
                    ref={(el) => {
                      navItemRefs.current[item.id] = el;
                    }}
                    href={item.href}
                    className={`nav-pill-link ${isCurrent ? 'is-active' : ''}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(event) => handleNavClick(event, item.id)}
                  >
                    <span className="nav-pill-label">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>

          <div className="nav-end-actions">
            <button
              type="button"
              className="theme-toggle-btn"
              aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              aria-pressed={isDark}
              title={isDark ? 'Mode terang' : 'Mode gelap'}
              onClick={onToggleTheme}
            >
              <span className="theme-toggle-icon" aria-hidden="true">
                <svg
                  className="theme-icon-sun"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
                <svg
                  className="theme-icon-moon"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
                </svg>
              </span>
            </button>

            <a
              href="#kontak"
              className={`btn-secondary nav-cta ${activePage === 'kontak' ? 'is-active' : ''}`}
              aria-current={activePage === 'kontak' ? 'page' : undefined}
              onClick={(event) => handleNavClick(event, 'kontak')}
            >
              Hubungi Saya
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              className="btn-menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className="btn-menu-disc" aria-hidden="true">
                {menuOpen ? (
                  <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                    <path d="M5 5l10 10M15 5L5 15" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
                    <path d="M4 6h12M4 10h12M4 14h12" />
                  </svg>
                )}
              </span>
              <span>{menuOpen ? 'Tutup' : 'Menu'}</span>
            </button>
          </div>
        </nav>

        {/* Menu Dropdown Mobile (Conditional Rendering &&) */}
        {menuOpen && (
          <div id="mobile-nav" className="mobile-menu-card">
            <ul className="mobile-menu-list">
              {navLinks.map((item) => {
                const isCurrent = activePage === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className={`mobile-menu-link ${isCurrent ? 'is-active' : ''}`}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={(event) => handleNavClick(event, item.id, true)}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
            <a
              href="#kontak"
              className={`btn-primary-on-sky mobile-menu-cta ${activePage === 'kontak' ? 'is-active' : ''}`}
              aria-current={activePage === 'kontak' ? 'page' : undefined}
              onClick={(event) => handleNavClick(event, 'kontak', true)}
            >
              <span>Hubungi Saya</span>
              <span className="btn-arrow-disc" aria-hidden="true">
                <svg className="btn-arrow-primary" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
                <svg className="btn-arrow-secondary" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </span>
            </a>
          </div>
        )}
      </header>

      {activePage === 'home' && (
        <main
          ref={mainRef}
          id="main-content"
          className="page-main page-main-home"
          tabIndex={-1}
        >
          <section ref={skyHeaderRef} id="home" className="sky-header page-view">
            <div className="sky-container">
              <div className="hero-poster">
                {/* Lapisan 2: Tipografi Raksasa di belakang potret */}
                <div className="hero-display-layer" aria-hidden="true">
                  <div className="hero-display-word">
                    {displayChars.map((char, idx) => (
                      <span key={`${char}-${idx}`} className="word-clip">
                        <span
                          className="word-reveal"
                          style={{ '--word-index': idx }}
                        >
                          {char}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Lapisan 3: Potret Transparan / Fallback Inisial HIZHI */}
                <div className="hero-portrait-layer">
                  <div className="hero-portrait-depth">
                    <div className="hero-portrait-stage hero-stagger" style={{ '--step': 1 }}>
                      {hasPhoto ? (
                        <img
                          src={profile.photoUrl}
                          alt={`Foto potret ${fullName}`}
                          width={1798}
                          height={1350}
                          fetchPriority="high"
                          decoding="async"
                          className="hero-portrait-img"
                          onError={() => setImgError(true)}
                        />
                      ) : (
                        <div
                          className="hero-portrait-fallback"
                          role="img"
                          aria-label={`Inisial profil ${fullName}`}
                        >
                          <span className="hero-portrait-fallback-text">
                            {profile.initials}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Lapisan 4a: Informasi Identitas (Pojok Kiri Bawah) */}
                <div className="hero-info-left">
                  <h1 className="hero-title">
                    <span className="sr-only">{fullName}</span>
                    <span className="hero-title-line" aria-hidden="true">
                      {renderStaggerWords(profile.firstName, 0)}
                    </span>
                    <span className="hero-title-line" aria-hidden="true">
                      {renderStaggerWords(profile.lastName, firstNameWords.length)}
                    </span>
                  </h1>

                  <p className="hero-tagline text-mask-reveal" style={{ '--text-step': 1 }}>
                    {profile.tagline}
                  </p>

                  <p className="hero-location text-mask-reveal" style={{ '--text-step': 2 }}>
                    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M8 14s4.5-4.1 4.5-7.5a4.5 4.5 0 1 0-9 0C3.5 9.9 8 14 8 14Z" />
                      <circle cx="8" cy="6.5" r="1.5" />
                    </svg>
                    <span>{profile.location}</span>
                  </p>
                </div>

                {/* Lapisan 4b: Ringkasan & Aksi (Pojok Kanan Bawah) */}
                <div className="hero-info-right">
                  <p className="hero-summary text-focus-reveal" style={{ '--text-step': 2 }}>
                    {profile.summary}
                  </p>

                  <div className="hero-actions hero-stagger" style={{ '--step': 3 }}>
                    <a
                      href="#proyek"
                      className="btn-primary-on-sky"
                      onClick={(event) => handleNavClick(event, 'proyek')}
                    >
                      <span>Lihat Proyek</span>
                      <span className="btn-arrow-disc" aria-hidden="true">
                        <svg className="btn-arrow-primary" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 8h10M9 4l4 4-4 4" />
                        </svg>
                        <svg className="btn-arrow-secondary" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 8h10M9 4l4 4-4 4" />
                        </svg>
                      </span>
                    </a>

                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary"
                    >
                      GitHub
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}
    </>
  );
}
