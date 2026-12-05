import { useState } from 'react';

const bioParagraphs = [
  {
    id: 'intro',
    text: 'Saya Hizbullah Hasan Ibrahim, mahasiswa S1 Sistem Informasi di Universitas Ahmad Dahlan sekaligus lulusan jurusan Rekayasa Perangkat Lunak (RPL) SMK N 1 Bantul.',
    lead: true,
  },
  {
    id: 'focus',
    text: 'Fokus utama saya berada di pengembangan antarmuka web modern serta perancangan UI/UX yang rapi dan terukur. Dalam berbagai proyek mandiri maupun studi, saya terbiasa membangun aplikasi responsif, mulai dari ruang kerja kolaboratif, manajemen tugas multi-tampilan, hingga visualisasi 3D langsung di browser.',
    lead: false,
  },
  {
    id: 'approach',
    text: 'Saya mengutamakan struktur kode yang bersih, konsisten di berbagai ukuran layar, dan mudah dirawat dalam jangka panjang. Di luar ekosistem front-end, saya juga terus memperdalam pengembangan back-end dan basis data agar antarmuka selaras dengan arsitektur sistem di belakangnya.',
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

export default function About() {
  const [activeCategory, setActiveCategory] = useState('Semua');

  const filteredSkills =
    activeCategory === 'Semua'
      ? skills
      : skills.filter((skill) => skill.category === activeCategory);

  return (
    <section id="tentang" className="section about-section">
      <div className="container">
        {/* Heading Block: Pill Label + Two-Tone Headline */}
        <div className="section-heading">
          <div className="label-pill">
            <span className="label-pill-disc" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="8" cy="5.5" r="2.5" />
                <path d="M3.5 13c.7-2.2 2.4-3.2 4.5-3.2s3.8 1 4.5 3.2" />
              </svg>
            </span>
            <span>Tentang Saya</span>
          </div>

          <h2 className="section-headline">
            Membangun Antarmuka{' '}
            <span className="headline-accent">yang Terstruktur</span>
          </h2>

          <p className="section-intro">
            Latar belakang akademik, pendekatan kerja, dan perangkat teknologi yang saya gunakan dalam membangun aplikasi web.
          </p>
        </div>

        {/* Dua Kolom: Kiri Bio + Pendidikan, Kanan Tray Card Skills */}
        <div className="about-grid">
          <div className="about-bio-col">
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
              <dl className="card education-card">
                {educationList.map((edu) => (
                  <div key={edu.id} className="education-item">
                    <dt className="education-label">{edu.label}</dt>
                    <dd className="education-value">{edu.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className="about-skills-col">
            <div className="card-tray">
              <div className="card card-wash skills-card">
                <div className="skills-header">
                  <div className="skills-title-group">
                    <span className="icon-tile" aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="7 6 3 10 7 14" />
                        <polyline points="13 6 17 10 13 14" />
                        <line x1="11" y1="4" x2="9" y2="16" />
                      </svg>
                    </span>
                    <h3 className="card-title">Daftar Keahlian</h3>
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
                        type="button"
                        className={`filter-chip ${isSelected ? 'is-selected' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => setActiveCategory(category)}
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
                      <span className="skill-badge-name">{skill.name}</span>
                      <span className="skill-badge-cat">{skill.category}</span>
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
                      onClick={() => setActiveCategory('Semua')}
                    >
                      Tampilkan semua
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}