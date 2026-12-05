import { useEffect, useRef, useState } from 'react';

const projects = [
  {
    id: 'rekaruang',
    title: 'RekaRuang',
    category: 'Web 3D',
    featured: true,
    summary:
      'Konfigurator tata letak ruang kerja 3D berbasis browser untuk merancang dan menata penempatan furnitur secara interaktif.',
    description:
      'Dibangun memakai Next.js, TypeScript, dan Three.js untuk merender kanvas 3D interaktif langsung di browser. Pengguna dapat menyesuaikan dimensi ruangan, memindahkan maupun memutar aset furnitur dengan batas tabrakan ruang, lalu meninjau tata letak dari berbagai sudut kamera.',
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
      'Menggunakan struktur data CRDT di atas React dan Next.js agar penyuntingan dokumen oleh banyak pengguna tersinkronisasi secara real-time tanpa konflik. Catatan proyek terhubung dengan papan Kanban untuk memantau progres tiap tugas dalam satu state ruang kerja.',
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
      'Aplikasi manajemen tugas multi-tampilan dengan mode List, Board, dan Kalender untuk mengatur prioritas harian.',
    description:
      'Mengolah satu sumber state tugas ke dalam tiga mode tampilan—List, Board, dan Kalender—lengkap dengan filter prioritas dan tenggat waktu. Arsitektur komponen dibangun dengan Next.js, TypeScript, React, dan Tailwind CSS agar perpindahan antar mode berjalan instan.',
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
      'Menghubungkan globe 3D Three.js dengan pembaruan REST API gempa bumi dan telemetri posisi ISS secara berkala. Koordinat lintang dan bujur dikonversi ke titik permukaan bola bumi sehingga pengguna dapat memutar globe dan memeriksa titik kejadian secara langsung.',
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
      'Merender model matahari, lintasan orbit, dan rotasi planet memakai JavaScript dan Three.js tanpa framework antarmuka tambahan. Pengguna dapat mengarahkan kamera secara bebas, mendekati tiap planet, dan mengamati pergerakan orbit secara kontinu di browser.',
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
      'Dibangun di atas Astro dan TypeScript dengan estetika antarmuka piksel 8-bit yang ringan. Selain memajang karya pilihan, situs ini menyematkan dua mini-game interaktif berbasis HTML5 Canvas API—Pixel Runner dan Arcade Claw Machine—yang dapat dimainkan langsung.',
    tech: ['Astro', 'TypeScript', 'HTML5', 'CSS3', 'Canvas API'],
    github: 'https://github.com/HizbullahHasanIbrahim/Porto-Pixel',
    images: [
      { src: '/projek/pixel-porto/cover.png', label: 'Halaman Utama' },
      { src: '/projek/pixel-porto/content-project.png', label: 'Etalase Proyek' },
      { src: '/projek/pixel-porto/content-game.png', label: 'Mini-Game 8-Bit' },
    ],
  },
];

function isOutsideDialogBox(event, dialog) {
  if (!dialog || event.target !== dialog) return false;
  const rect = dialog.getBoundingClientRect();
  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState({});
  const dialogRef = useRef(null);
  const pressedBackdropRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !selectedProject) return undefined;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog.open) {
        dialog.close();
      }
    };
  }, [selectedProject]);

  function openProjectModal(project) {
    setSelectedProject(project);
    setActiveImageIdx(0);
  }

  function closeProjectModal() {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    } else {
      setSelectedProject(null);
    }
  }

  function handleDialogCancel() {
    pressedBackdropRef.current = false;
  }

  function handleDialogClose() {
    pressedBackdropRef.current = false;
    if (!dialogRef.current?.open) {
      setSelectedProject(null);
    }
  }

  function handleDialogMouseDown(event) {
    pressedBackdropRef.current = isOutsideDialogBox(event, dialogRef.current);
  }

  function handleDialogClick(event) {
    const shouldClose =
      pressedBackdropRef.current &&
      isOutsideDialogBox(event, dialogRef.current);
    pressedBackdropRef.current = false;
    if (shouldClose) {
      closeProjectModal();
    }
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
        {/* Heading Block: Two-Tone Headline */}
        <div className="section-heading">
          <h2 className="section-headline">
            Karya Web &amp;{' '}
            <span className="headline-accent">Eksperimen 3D</span>
          </h2>

          <p className="section-intro">
            Enam proyek pilihan dari ruang kerja kolaboratif hingga simulasi 3D di browser. Pilih Lihat Detail untuk meninjau galeri antarmuka dan arsitektur tiap proyek.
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
                        width={640}
                        height={400}
                        loading="lazy"
                        decoding="async"
                        className="project-thumb-img"
                        onError={() => markImageFailed(cover.src)}
                      />
                    ) : (
                      <div
                        className="project-thumb-fallback"
                        role="img"
                        aria-label={`Preview ${project.title}`}
                      >
                        <span className="fallback-eyebrow">{project.category}</span>
                        <span className="fallback-title">{project.title}</span>
                      </div>
                    )}
                  </div>

                  <div className="project-meta-row">
                    <span className="meta-tag">{project.category}</span>
                    {project.featured && (
                      <span className="featured-chip">Proyek Utama</span>
                    )}
                  </div>

                  <h3 className="card-title project-title">{project.title}</h3>
                  <p className="project-summary">{project.summary}</p>

                  <ul className="project-tech-list">
                    {project.tech.map((item) => (
                      <li key={item} className="tech-pill">
                        {item}
                      </li>
                    ))}
                  </ul>

                  <div className="project-card-footer">
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() => openProjectModal(project)}
                    >
                      <span>Lihat Detail</span>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
      </div>

      {/* Modal Detail Proyek menggunakan Native <dialog> (React 19 Pattern) */}
      <dialog
        ref={dialogRef}
        className="project-dialog"
        aria-labelledby="project-modal-title"
        onCancel={handleDialogCancel}
        onClose={handleDialogClose}
        onMouseDown={handleDialogMouseDown}
        onClick={handleDialogClick}
      >
        {selectedProject && currentModalImage && (
          <div className="modal-panel">
            <div className="modal-header">
              <div>
                <div className="project-meta-row">
                  <span className="meta-tag">{selectedProject.category}</span>
                  {selectedProject.featured && (
                    <span className="featured-chip">Proyek Utama</span>
                  )}
                </div>
                <h2 id="project-modal-title" className="modal-title">
                  {selectedProject.title}
                </h2>
              </div>

              <button
                type="button"
                className="modal-close-btn"
                aria-label="Tutup detail proyek"
                onClick={closeProjectModal}
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
                  <line x1="5" y1="5" x2="15" y2="15" />
                  <line x1="15" y1="5" x2="5" y2="15" />
                </svg>
              </button>
            </div>

            <div className="modal-body">
              <div className="modal-preview">
                {!failedSrcs[currentModalImage.src] ? (
                  <img
                    key={currentModalImage.src}
                    src={currentModalImage.src}
                    alt={`Tangkapan layar ${selectedProject.title} — ${currentModalImage.label}`}
                    decoding="async"
                    className="modal-preview-img"
                    onError={() => markImageFailed(currentModalImage.src)}
                  />
                ) : (
                  <div
                    className="project-thumb-fallback"
                    role="img"
                    aria-label={`Preview ${selectedProject.title} — ${currentModalImage.label} tidak tersedia`}
                  >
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
                <h3 className="modal-tech-heading">Teknologi yang digunakan</h3>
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
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8h10M9 4l4 4-4 4" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
