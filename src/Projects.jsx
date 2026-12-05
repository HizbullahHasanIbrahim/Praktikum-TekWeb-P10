import { useEffect, useState } from 'react';

const projects = [
  {
    id: 'rekaruang',
    title: 'RekaRuang v1.0.0',
    category: 'Web 3D',
    featured: true,
    summary:
      'Konfigurator tata letak ruang kerja 3D berbasis browser untuk merancang dan menata penempatan furnitur secara interaktif.',
    description:
      'Konfigurator ruang kerja dan interior 3D berbasis browser yang memungkinkan pengguna mengatur dimensi ruangan, menempatkan aset furnitur secara interaktif, dan meninjau tata letak dari berbagai sudut pandang.',
    tech: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Three.js'],
    github: 'https://github.com/HizbullahHasanIbrahim/rekaruang',
    images: [
      { src: '/projek/rekaruang/cover.png', label: 'Tampilan Utama' },
      { src: '/projek/rekaruang/content.png', label: 'Editor 3D' },
    ],
  },
  {
    id: 'note-project',
    title: 'Note & Project Workspace',
    category: 'Kolaborasi',
    featured: true,
    summary:
      'Ruang kerja kolaboratif yang menggabungkan editor dokumen real-time berbasis CRDT dan papan Kanban dalam satu antarmuka.',
    description:
      'Workspace kolaboratif untuk mengelola catatan proyek dan progres tim dalam satu tempat. Menggabungkan sinkronisasi dokumen real-time berbasis CRDT dengan papan Kanban yang terstruktur.',
    tech: ['Next.js', 'TypeScript', 'React', 'Tailwind CSS', 'CRDT'],
    github: 'https://github.com/HizbullahHasanIbrahim/note-project-workspace',
    images: [
      { src: '/projek/note-project-workspace/cover.png', label: 'Beranda Workspace' },
      { src: '/projek/note-project-workspace/content.png', label: 'Dokumen & Kanban' },
    ],
  },
  {
    id: 'taskflow',
    title: 'TaskFlow',
    category: 'Produktivitas',
    featured: false,
    summary:
      'Aplikasi manajemen tugas multi-tampilan dengan mode List, Board, dan Kalender untuk mengatur prioritas harian secara terstruktur.',
    description:
      'Aplikasi manajemen tugas dengan dukungan tampilan List, Board, dan Kalender. Dirancang untuk membantu pengguna mengelompokkan target harian, memantau tenggat waktu, dan menjaga ritme pengerjaan.',
    tech: ['Next.js', 'TypeScript', 'React', 'Tailwind CSS'],
    github: 'https://github.com/HizbullahHasanIbrahim/taskflow-workspace',
    images: [
      { src: '/projek/task-flow/cover.png', label: 'Ringkasan Tugas' },
      { src: '/projek/task-flow/content.png', label: 'Tampilan Board' },
    ],
  },
  {
    id: 'earth-live',
    title: 'Earth Live',
    category: 'Visualisasi Data',
    featured: false,
    summary:
      'Visualisasi globe bumi 3D interaktif untuk memantau aktivitas gempa bumi dan posisi orbit stasiun ruang angkasa ISS secara langsung.',
    description:
      'Aplikasi globe bumi 3D interaktif yang memetakan data gempa bumi terbaru sekaligus melacak posisi lintasan Stasiun Ruang Angkasa Internasional (ISS) secara real-time di permukaan bumi.',
    tech: ['Next.js', 'JavaScript', 'Three.js', 'REST API', 'Tailwind CSS'],
    github: 'https://github.com/HizbullahHasanIbrahim/earth-live-globe',
    images: [
      { src: '/projek/earth-live-globe/cover.png', label: 'Globe 3D & ISS Tracker' },
    ],
  },
  {
    id: 'solar-system',
    title: 'Interactive 3D Solar System',
    category: 'Simulasi 3D',
    featured: false,
    summary:
      'Simulasi tata surya 3D berbasis web yang menampilkan pergerakan orbit planet dengan eksplorasi kamera interaktif.',
    description:
      'Simulasi sistem tata surya 3D di browser dengan pergerakan orbit planet yang dapat diamati secara bebas melalui kontrol kamera interaktif untuk keperluan eksplorasi visual.',
    tech: ['JavaScript', 'Three.js', 'HTML5', 'CSS3'],
    github: 'https://github.com/HizbullahHasanIbrahim/Tata-surya-3D',
    images: [
      { src: '/projek/tata-surya-3d/cover.png', label: 'Simulasi Orbit' },
    ],
  },
  {
    id: 'pixel-porto',
    title: 'Pixel Porto',
    category: 'Eksperimen UI',
    featured: false,
    summary:
      'Eksperimen portofolio bergaya retro 8-bit yang dilengkapi mini-game Pixel Runner dan Arcade Claw Machine langsung di halaman web.',
    description:
      'Eksplorasi situs portofolio bertema retro 8-bit yang memadukan presentasi karya dengan interaksi permainan langsung seperti mini-game Pixel Runner dan Arcade Claw Machine.',
    tech: ['Astro', 'TypeScript', 'HTML5', 'CSS3', 'Canvas API'],
    github: 'https://github.com/HizbullahHasanIbrahim/Porto-Pixel',
    images: [
      { src: '/projek/pixel-porto/cover.png', label: 'Halaman Utama' },
      { src: '/projek/pixel-porto/content-project.png', label: 'Etalase Proyek' },
      { src: '/projek/pixel-porto/content-game.png', label: 'Mini-Game 8-Bit' },
    ],
  },
];

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState({});

  useEffect(() => {
    if (!selectedProject) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedProject]);

  function openProjectModal(project) {
    setSelectedProject(project);
    setActiveImageIdx(0);
  }

  function closeProjectModal() {
    setSelectedProject(null);
  }

  function markImageFailed(src) {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }

  const currentModalImage = selectedProject
    ? selectedProject.images[activeImageIdx] || selectedProject.images[0]
    : null;

  return (
    <section id="proyek" className="section projects-section">
      <div className="container">
        {/* Heading Block: Pill Label + Two-Tone Headline */}
        <div className="section-heading">
          <div className="label-pill">
            <span className="label-pill-disc" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2.5" y="3" width="11" height="10" rx="2" />
                <path d="M2.5 6.5h11" />
              </svg>
            </span>
            <span>Proyek Pilihan</span>
          </div>

          <h2 className="section-headline">
            Karya Web &amp;{' '}
            <span className="headline-accent">Eksperimen 3D</span>
          </h2>

          <p className="section-intro">
            Kumpulan {projects.length} proyek pilihan yang berfokus pada ruang kerja kolaboratif, manajemen alur tugas, dan grafika 3D interaktif di browser.
          </p>
        </div>

        {/* Grid 6 Kartu Proyek (Array of Objects + .map() dengan key unik) */}
        <div className="projects-grid">
          {projects.map((project) => {
            const cover = project.images[0];
            const isCoverFailed = Boolean(failedSrcs[cover.src]);

            return (
              <div key={project.id} className="card-tray">
                <article className="card card-wash project-card">
                  <div className="project-thumb">
                    {!isCoverFailed ? (
                      <img
                        src={cover.src}
                        alt={`Tangkapan layar ${project.title}`}
                        loading="lazy"
                        className="project-thumb-img"
                        onError={() => markImageFailed(cover.src)}
                      />
                    ) : (
                      <div className="project-thumb-fallback" role="img" aria-label={`Preview ${project.title}`}>
                        <span className="fallback-eyebrow">{project.category}</span>
                        <span className="fallback-title">{project.title}</span>
                      </div>
                    )}
                  </div>

                  <div className="project-meta-row">
                    <span className="meta-tag">{project.category}</span>
                    {project.featured && (
                      <span className="featured-chip">Unggulan</span>
                    )}
                  </div>

                  <h3 className="card-title project-title">{project.title}</h3>
                  <p className="project-summary">{project.summary}</p>

                  <ul className="project-tech-list">
                    {project.tech.slice(0, 3).map((item) => (
                      <li key={item} className="tech-pill">
                        {item}
                      </li>
                    ))}
                    {project.tech.length > 3 && (
                      <li className="tech-pill tech-pill-more tabular-nums">
                        +{project.tech.length - 3}
                      </li>
                    )}
                  </ul>

                  <div className="project-card-footer">
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() => openProjectModal(project)}
                    >
                      <span>Lihat Detail</span>
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M3 8h10M9 4l4 4-4 4" />
                      </svg>
                    </button>

                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="project-repo-link"
                    >
                      GitHub
                    </a>
                  </div>
                </article>
              </div>
            );
          })}
        </div>

        {/* Closing Card ala Clearday sebagai Penutup Halaman */}
        <div className="closing-card">
          <div className="sky-label-pill">
            <span className="sky-label-disc" aria-hidden="true">
              <span className="sky-label-dot" />
            </span>
            <span>Terbuka untuk Kolaborasi</span>
          </div>

          <h2 className="closing-headline">
            Mari Bangun Antarmuka Web yang Jelas dan Terukur
          </h2>

          <p className="closing-intro">
            Tertarik berdiskusi tentang proyek front-end, UI/UX, atau eksplorasi web interaktif? Hubungi saya langsung melalui email atau GitHub.
          </p>

          <div className="closing-actions">
            <a href="mailto:hasanjo365@gmail.com" className="btn-primary-on-sky">
              <span>Kirim Email</span>
              <span className="btn-arrow-disc" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </span>
            </a>

            <a
              href="https://github.com/HizbullahHasanIbrahim"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              Lihat GitHub
            </a>
          </div>
        </div>
      </div>

      {/* Modal Detail Proyek (Conditional Rendering &&) */}
      {selectedProject && currentModalImage && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeProjectModal();
            }
          }}
        >
          <div
            className="modal-panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="modal-header">
              <div>
                <div className="project-meta-row">
                  <span className="meta-tag">{selectedProject.category}</span>
                  {selectedProject.featured && (
                    <span className="featured-chip">Unggulan</span>
                  )}
                </div>
                <h3 id="project-modal-title" className="modal-title">
                  {selectedProject.title}
                </h3>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                aria-label="Tutup detail proyek"
                onClick={closeProjectModal}
              >
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                  <line x1="5" y1="5" x2="15" y2="15" />
                  <line x1="15" y1="5" x2="5" y2="15" />
                </svg>
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-preview">
                {!failedSrcs[currentModalImage.src] ? (
                  <img
                    src={currentModalImage.src}
                    alt={`Tangkapan layar ${selectedProject.title} — ${currentModalImage.label}`}
                    className="modal-preview-img"
                    onError={() => markImageFailed(currentModalImage.src)}
                  />
                ) : (
                  <div className="project-thumb-fallback">
                    <span className="fallback-eyebrow">Preview tidak tersedia</span>
                    <span className="fallback-title">
                      {selectedProject.title} — {currentModalImage.label}
                    </span>
                  </div>
                )}
              </div>

              {selectedProject.images.length > 1 && (
                <div className="chip-tray modal-gallery-tabs" role="group" aria-label="Pilih tampilan proyek">
                  {selectedProject.images.map((img, index) => {
                    const isCurrent = index === activeImageIdx;
                    return (
                      <button
                        key={img.src}
                        type="button"
                        className={`filter-chip ${isCurrent ? 'is-selected' : ''}`}
                        aria-pressed={isCurrent}
                        onClick={() => setActiveImageIdx(index)}
                      >
                        {img.label}
                      </button>
                    );
                  })}
                </div>
              )}

              <p className="modal-description">{selectedProject.description}</p>

              <div className="modal-tech-block">
                <h4 className="modal-tech-heading">Teknologi yang digunakan</h4>
                <ul className="project-tech-list">
                  {selectedProject.tech.map((item) => (
                    <li key={item} className="tech-pill">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={closeProjectModal}
              >
                Tutup
              </button>

              <a
                href={selectedProject.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <span>Buka Repository GitHub</span>
                <span className="btn-arrow-disc" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8h10M9 4l4 4-4 4" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}