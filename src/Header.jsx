import { useState } from 'react';

const profile = {
  brand: 'HHI.',
  firstName: 'Hizbullah Hasan',
  lastName: 'Ibrahim',
  initials: 'HHI',
  tagline: 'Front-End Developer | UI/UX Enthusiast',
  summary:
    'Merancang dan membangun antarmuka web yang terstruktur, cepat, dan mudah dipahami, mulai dari ruang kerja kolaboratif hingga visualisasi 3D di browser.',
  location: 'Yogyakarta, Indonesia',
  photoUrl: '/fotoku/fotoku.jpeg',
  email: 'hasanjo365@gmail.com',
  isAvailable: true,
};

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Tentang', href: '#tentang' },
  { label: 'Proyek', href: '#proyek' },
];

export default function Header() {
  const [imgError, setImgError] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const fullName = `${profile.firstName} ${profile.lastName}`;
  const hasPhoto = Boolean(profile.photoUrl) && !imgError;

  return (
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
            type="button"
            className="btn-menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="btn-menu-disc" aria-hidden="true">
              {menuOpen ? '×' : '≡'}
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
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </span>
            </a>
          </div>
        )}

        {/* Konten Utama Hero (Adaptasi Sky Panel Clearday) */}
        <div className="hero-content">
          {profile.isAvailable && (
            <div className="sky-label-pill">
              <span className="sky-label-disc" aria-hidden="true">
                <span className="sky-label-dot" />
              </span>
              <span>{profile.location}</span>
            </div>
          )}

          {/* Bingkai Kaca Foto Profil / Placeholder Inisial (Conditional Rendering ? :) */}
          <div className="avatar-rim">
            <div className="avatar-frame">
              {hasPhoto ? (
                <img
                  src={profile.photoUrl}
                  alt={`Foto profil ${fullName}`}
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
          <p className="hero-summary">{profile.summary}</p>

          <div className="hero-actions">
            <a href="#proyek" className="btn-primary-on-sky">
              <span>Lihat Proyek</span>
              <span className="btn-arrow-disc" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </span>
            </a>

            <a href={`mailto:${profile.email}`} className="btn-secondary">
              Hubungi Saya
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}