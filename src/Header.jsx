import { useEffect, useRef, useState } from 'react';

const profile = {
  brand: 'HHI',
  firstName: 'Hizbullah Hasan',
  lastName: 'Ibrahim',
  initials: 'HHI',
  tagline: 'Mahasiswa Sistem Informasi UAD · Front-End Web Developer',
  summary:
    'Membangun aplikasi web responsif dengan React dan Next.js, mulai dari ruang kerja kolaboratif hingga antarmuka 3D langsung di browser.',
  location: 'Yogyakarta, Indonesia',
  photoUrl: '/fotoku/fotoku.jpeg',
  email: 'hasanjo365@gmail.com',
  github: 'https://github.com/HizbullahHasanIbrahim',
};

const navLinks = [
  { label: 'Beranda', href: '#home' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Proyek', href: '#proyek' },
];

export default function Header() {
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  const fullName = `${profile.firstName} ${profile.lastName}`;
  const hasPhoto = Boolean(profile.photoUrl) && !imgError;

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

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <header id="home" className="sky-header">
        <div className="sky-container">
          {/* Baris Navigasi Atas */}
          <nav className="top-nav" aria-label="Navigasi utama">
            <a href="#home" className="brand-link" aria-label={fullName}>
              <span className="brand-ring" aria-hidden="true" />
              <span className="brand-text">{profile.brand}</span>
            </a>

            <ul className="nav-pill-group">
              {navLinks.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="nav-pill-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <a href={`mailto:${profile.email}`} className="btn-secondary nav-cta">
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
                {navLinks.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="mobile-menu-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
              <a
                href={`mailto:${profile.email}`}
                className="btn-primary-on-sky mobile-menu-cta"
                onClick={() => setMenuOpen(false)}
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

          {/* Konten Utama Hero (Adaptasi Sky Panel Clearday) */}
          <div className="hero-content">
            {/* Bingkai Kaca Foto Profil / Placeholder Inisial (Conditional Rendering ? :) */}
            <div className="avatar-rim">
              <div className="avatar-frame">
                {hasPhoto ? (
                  <img
                    src={profile.photoUrl}
                    alt={`Foto profil ${fullName}`}
                    width={128}
                    height={128}
                    fetchPriority="high"
                    decoding="async"
                    className="avatar-img"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div
                    className="avatar-placeholder"
                    role="img"
                    aria-label={`Inisial profil ${fullName}`}
                  >
                    {profile.initials}
                  </div>
                )}
              </div>
            </div>

            <h1 className="hero-title">
              <span className="hero-title-line">{profile.firstName}</span>
              <span className="hero-title-line">{profile.lastName}</span>
            </h1>

            <p className="hero-tagline">{profile.tagline}</p>

            <p className="hero-location">
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 14s4.5-4.1 4.5-7.5a4.5 4.5 0 1 0-9 0C3.5 9.9 8 14 8 14Z" />
                <circle cx="8" cy="6.5" r="1.5" />
              </svg>
              <span>{profile.location}</span>
            </p>

            <p className="hero-summary">{profile.summary}</p>

            <div className="hero-actions">
              <a href="#proyek" className="btn-primary-on-sky">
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
        </div>
      </header>
    </>
  );
}
