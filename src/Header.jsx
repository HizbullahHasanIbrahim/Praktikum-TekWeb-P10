import { useEffect, useRef, useState } from 'react';
import { renderStaggerWords } from './motionUtils';

const profile = {
  brand: 'HHI',
  firstName: 'Hizbullah Hasan',
  lastName: 'Ibrahim',
  initials: 'HHI',
  tagline: 'Front-End Web Developer',
  affiliation: 'Mahasiswa Sistem Informasi, Universitas Ahmad Dahlan',
  summary:
    'Membangun aplikasi web responsif dengan React dan Next.js, mulai dari ruang kerja kolaboratif hingga antarmuka 3D langsung di browser.',
  location: 'Yogyakarta, Indonesia',
  photoUrl: '/fotoku/fotoku.jpeg',
  email: 'hasanjo365@gmail.com',
  github: 'https://github.com/HizbullahHasanIbrahim',
};

const navLinks = [
  { id: 'home', label: 'Beranda', href: '#home' },
  { id: 'tentang', label: 'Tentang', href: '#tentang' },
  { id: 'proyek', label: 'Proyek', href: '#proyek' },
];

export default function Header({ activePage, onNavigate, mainRef }) {
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(
    () => typeof window !== 'undefined' && window.scrollY > 8
  );
  const menuButtonRef = useRef(null);
  const navWrapRef = useRef(null);

  const firstNameWords = profile.firstName.split(' ');
  const fullName = `${profile.firstName} ${profile.lastName}`;
  const hasPhoto = Boolean(profile.photoUrl) && !imgError;
  const isGlassNav = activePage !== 'home' || isScrolled;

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
      <a href="#main-content" className="skip-link">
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

          <ul className="nav-pill-group">
            {navLinks.map((item) => {
              const isCurrent = activePage === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className={`nav-pill-link ${isCurrent ? 'is-active' : ''}`}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={(event) => handleNavClick(event, item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>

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
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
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
          <section id="home" className="sky-header page-view">
            <div className="sky-container">
              {/* Classic Split Hero (Opsi A) */}
              <div className="hero-split">
                <div className="hero-copy">
                  <h1 className="hero-title">
                    <span className="sr-only">{fullName}</span>
                    <span className="hero-title-line" aria-hidden="true">
                      {renderStaggerWords(profile.firstName, 0)}
                    </span>
                    <span className="hero-title-line" aria-hidden="true">
                      {renderStaggerWords(profile.lastName, firstNameWords.length)}
                    </span>
                  </h1>

                  <p className="hero-tagline hero-stagger" style={{ '--step': 1 }}>
                    {profile.tagline}
                  </p>

                  <div className="hero-meta hero-stagger" style={{ '--step': 1 }}>
                    <p className="hero-affiliation">{profile.affiliation}</p>
                    <p className="hero-location">
                      <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M8 14s4.5-4.1 4.5-7.5a4.5 4.5 0 1 0-9 0C3.5 9.9 8 14 8 14Z" />
                        <circle cx="8" cy="6.5" r="1.5" />
                      </svg>
                      <span>{profile.location}</span>
                    </p>
                  </div>

                  <p className="hero-summary hero-stagger" style={{ '--step': 2 }}>
                    {profile.summary}
                  </p>

                  <div className="hero-actions hero-stagger" style={{ '--step': 2 }}>
                    <a
                      href="#proyek"
                      className="btn-primary-on-sky"
                      onClick={(event) => handleNavClick(event, 'proyek')}
                    >
                      <span>Lihat Proyek</span>
                      <span className="btn-arrow-disc" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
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

                <div className="hero-visual hero-stagger" style={{ '--step': 3 }}>
                  {/* Bingkai Kaca Foto Potret 4:5 / Placeholder Inisial (Conditional Rendering ? :) */}
                  <div className="portrait-rim">
                    <div className="portrait-frame">
                      {hasPhoto ? (
                        <img
                          src={profile.photoUrl}
                          alt={`Foto profil ${fullName}`}
                          width={400}
                          height={500}
                          fetchPriority="high"
                          decoding="async"
                          className="portrait-img"
                          onError={() => setImgError(true)}
                        />
                      ) : (
                        <div
                          className="portrait-placeholder"
                          role="img"
                          aria-label={`Inisial profil ${fullName}`}
                        >
                          {profile.initials}
                        </div>
                      )}
                    </div>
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
