import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { renderStaggerWords, runScopedViewTransition } from './motionUtils';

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

export default function Projects({ onNavigate, initialEdge = 'start' }) {
  const initialTotalPages = Math.ceil(projects.length / 2);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [failedSrcs, setFailedSrcs] = useState({});

  const [canScrollPrev, setCanScrollPrev] = useState(() => initialEdge === 'end');
  const [canScrollNext, setCanScrollNext] = useState(() => initialEdge !== 'end');
  const [activePage, setActivePage] = useState(() =>
    initialEdge === 'end' ? initialTotalPages : 1
  );
  const [totalPages, setTotalPages] = useState(initialTotalPages);

  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressRef = useRef(null);
  const prevBtnRef = useRef(null);
  const nextBtnRef = useRef(null);
  const footerPrevRef = useRef(null);
  const footerNextRef = useRef(null);
  const dialogRef = useRef(null);
  const pressedBackdropRef = useRef(false);
  const selectedProjectRef = useRef(null);
  const galleryRequestTokenRef = useRef(0);
  const onNavigateRef = useRef(onNavigate);
  const targetScrollLeftRef = useRef(null);
  const lerpFrameRef = useRef(0);
  const edgeReachedAtRef = useRef(0);
  const edgeAccRef = useRef(0);
  const edgeResetTimerRef = useRef(null);
  const atLeftEdgeRef = useRef(initialEdge !== 'end');
  const atRightEdgeRef = useRef(initialEdge === 'end');
  const lastUiStateRef = useRef({
    canPrev: initialEdge === 'end',
    canNext: initialEdge !== 'end',
    activePage: initialEdge === 'end' ? initialTotalPages : 1,
    totalPages: initialTotalPages,
  });

  useEffect(() => {
    onNavigateRef.current = onNavigate;
  }, [onNavigate]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    targetScrollLeftRef.current = null;
    if (lerpFrameRef.current) {
      window.cancelAnimationFrame(lerpFrameRef.current);
      lerpFrameRef.current = 0;
    }
    edgeAccRef.current = 0;
    footerPrevRef.current?.style.setProperty('--edge-pull', '0');
    footerNextRef.current?.style.setProperty('--edge-pull', '0');
    if (edgeResetTimerRef.current) {
      window.clearTimeout(edgeResetTimerRef.current);
      edgeResetTimerRef.current = null;
    }

    const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    if (initialEdge === 'end') {
      viewport.scrollLeft = maxScroll;
      atLeftEdgeRef.current = maxScroll <= 2;
      atRightEdgeRef.current = true;
      edgeReachedAtRef.current = performance.now();
      if (progressRef.current) {
        progressRef.current.style.transform = maxScroll > 0 ? 'scaleX(1)' : 'scaleX(0)';
      }
    } else {
      viewport.scrollLeft = 0;
      atLeftEdgeRef.current = true;
      atRightEdgeRef.current = maxScroll <= 2;
      edgeReachedAtRef.current = performance.now();
      if (progressRef.current) {
        progressRef.current.style.transform = 'scaleX(0)';
      }
    }
  }, [initialEdge]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return undefined;

    let syncFrameId = 0;

    const resetEdgeAcc = () => {
      edgeAccRef.current = 0;
      footerPrevRef.current?.style.setProperty('--edge-pull', '0');
      footerNextRef.current?.style.setProperty('--edge-pull', '0');
      if (edgeResetTimerRef.current) {
        window.clearTimeout(edgeResetTimerRef.current);
        edgeResetTimerRef.current = null;
      }
    };

    const stopWheelLerp = () => {
      targetScrollLeftRef.current = null;
      if (lerpFrameRef.current) {
        window.cancelAnimationFrame(lerpFrameRef.current);
        lerpFrameRef.current = 0;
      }
    };

    const syncViewportMetrics = () => {
      const vpStyles = window.getComputedStyle(viewport);
      const padLeft = Number.parseFloat(vpStyles.paddingLeft) || 0;
      const padRight = Number.parseFloat(vpStyles.paddingRight) || 0;
      const padX = padLeft + padRight;
      const contentWidth = Math.max(0, viewport.clientWidth - padX);

      const trackStyles = window.getComputedStyle(track);
      const gap = Number.parseFloat(trackStyles.columnGap || trackStyles.gap) || 24;
      const firstItem = track.firstElementChild;
      const itemWidth = firstItem ? firstItem.getBoundingClientRect().width : contentWidth;
      const cardsPerView =
        itemWidth > 0
          ? Math.max(1, Math.round((contentWidth + gap) / (itemWidth + gap)))
          : 1;
      const nextTotalPages = Math.max(1, Math.ceil(projects.length / cardsPerView));

      const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const currentLeft = viewport.scrollLeft;
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      const vpCenter = currentLeft + viewport.clientWidth * 0.5;
      const halfSpan = Math.max(viewport.clientWidth * 0.65, 1);
      const trackItems = Array.from(track.children);
      const cardParallaxes = prefersReducedMotion
        ? trackItems.map(() => 0)
        : trackItems.map((child) => {
            const center = padLeft + child.offsetLeft + child.offsetWidth * 0.5;
            return Math.max(-1, Math.min(1, (center - vpCenter) / halfSpan));
          });
      const atLeft = currentLeft <= 2;
      const atRight = maxScroll > 2 ? currentLeft >= maxScroll - 2 : true;

      if ((atLeft && !atLeftEdgeRef.current) || (atRight && !atRightEdgeRef.current)) {
        edgeReachedAtRef.current = performance.now();
      }
      atLeftEdgeRef.current = atLeft;
      atRightEdgeRef.current = atRight;

      const nextCanPrev = currentLeft > 4;
      const nextCanNext = currentLeft < maxScroll - 4;
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, currentLeft / maxScroll)) : 0;

      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }

      trackItems.forEach((child, idx) => {
        child.style.setProperty(
          '--card-parallax',
          prefersReducedMotion ? '0' : cardParallaxes[idx].toFixed(3)
        );
      });

      let nextPage = 1;
      if (maxScroll > 0) {
        if (!nextCanNext) {
          nextPage = nextTotalPages;
        } else if (!nextCanPrev) {
          nextPage = 1;
        } else {
          nextPage = Math.min(
            nextTotalPages,
            Math.max(1, Math.round(progress * (nextTotalPages - 1)) + 1)
          );
        }
      }

      if (!nextCanPrev && document.activeElement === prevBtnRef.current && nextCanNext) {
        nextBtnRef.current?.focus();
      } else if (!nextCanNext && document.activeElement === nextBtnRef.current && nextCanPrev) {
        prevBtnRef.current?.focus();
      }

      const prev = lastUiStateRef.current;
      if (prev.canPrev !== nextCanPrev) {
        prev.canPrev = nextCanPrev;
        setCanScrollPrev(nextCanPrev);
      }
      if (prev.canNext !== nextCanNext) {
        prev.canNext = nextCanNext;
        setCanScrollNext(nextCanNext);
      }
      if (prev.activePage !== nextPage) {
        prev.activePage = nextPage;
        setActivePage(nextPage);
      }
      if (prev.totalPages !== nextTotalPages) {
        prev.totalPages = nextTotalPages;
        setTotalPages(nextTotalPages);
      }
    };

    const scheduleSync = () => {
      if (syncFrameId) return;
      syncFrameId = window.requestAnimationFrame(() => {
        syncFrameId = 0;
        syncViewportMetrics();
      });
    };

    const handleWindowWheel = (event) => {
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      if (
        selectedProjectRef.current !== null ||
        dialogRef.current?.open ||
        document.querySelector('dialog[open]') ||
        document.getElementById('mobile-nav')
      ) {
        return;
      }
      if (document.documentElement.dataset.transitionDir) {
        event.preventDefault();
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      let delta = event.deltaY;
      if (event.deltaMode === 1) {
        delta *= 16;
      } else if (event.deltaMode === 2) {
        delta *= viewport.clientHeight;
      }
      if (Math.abs(delta) < 0.5) return;

      const hasVerticalOverflow =
        document.documentElement.scrollHeight > window.innerHeight + 16;
      const isOverViewport =
        event.target instanceof Node && viewport.contains(event.target);
      const isOverNavbar =
        event.target instanceof Element &&
        Boolean(event.target.closest('.floating-nav-wrap'));
      if (hasVerticalOverflow && !isOverViewport && !isOverNavbar) {
        const atTop = window.scrollY <= 2;
        const atBottom =
          window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        if ((delta > 0 && !atBottom) || (delta < 0 && !atTop)) {
          resetEdgeAcc();
          return;
        }
      }

      const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const currentTarget = targetScrollLeftRef.current ?? viewport.scrollLeft;
      const canMoveRight = delta > 0 && currentTarget < maxScrollLeft - 2;
      const canMoveLeft = delta < 0 && currentTarget > 2;

      // Kasus 1: Masih ada ruang geser horizontal pada strip kartu
      if (maxScrollLeft > 2 && (canMoveRight || canMoveLeft)) {
        resetEdgeAcc();
        event.preventDefault();

        const nextTarget = Math.min(maxScrollLeft, Math.max(0, currentTarget + delta));
        if (
          (delta > 0 && nextTarget >= maxScrollLeft - 2) ||
          (delta < 0 && nextTarget <= 2)
        ) {
          edgeReachedAtRef.current = performance.now();
        }

        const prefersReducedMotion =
          window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (prefersReducedMotion) {
          stopWheelLerp();
          viewport.scrollLeft = nextTarget;
          return;
        }

        targetScrollLeftRef.current = nextTarget;
        if (!lerpFrameRef.current) {
          const stepLerp = () => {
            const target = targetScrollLeftRef.current;
            if (target === null) {
              lerpFrameRef.current = 0;
              return;
            }
            const current = viewport.scrollLeft;
            const diff = target - current;
            if (Math.abs(diff) < 0.5) {
              viewport.scrollLeft = target;
              targetScrollLeftRef.current = null;
              lerpFrameRef.current = 0;
              if (target >= maxScrollLeft - 2 || target <= 2) {
                edgeReachedAtRef.current = performance.now();
              }
              return;
            }
            viewport.scrollLeft = current + diff * 0.18;
            lerpFrameRef.current = window.requestAnimationFrame(stepLerp);
          };
          lerpFrameRef.current = window.requestAnimationFrame(stepLerp);
        }
        return;
      }

      // Kasus 2: Sudah mentok di ujung kanan atau kiri -> edge buffer -> pindah halaman
      event.preventDefault();

      const atRightBound = delta > 0 && viewport.scrollLeft >= maxScrollLeft - 2;
      const atLeftBound = delta < 0 && viewport.scrollLeft <= 2;
      if (!atRightBound && !atLeftBound) {
        resetEdgeAcc();
        edgeReachedAtRef.current = performance.now();
        return;
      }

      const now = performance.now();
      if (now - edgeReachedAtRef.current < 280) {
        resetEdgeAcc();
        return;
      }

      if (edgeAccRef.current !== 0 && Math.sign(delta) !== Math.sign(edgeAccRef.current)) {
        edgeAccRef.current = 0;
      }
      edgeAccRef.current += delta;

      const pullProgress = Math.min(1, Math.abs(edgeAccRef.current) / 120);
      if (atRightBound) {
        footerNextRef.current?.style.setProperty('--edge-pull', pullProgress.toFixed(3));
        footerPrevRef.current?.style.setProperty('--edge-pull', '0');
      } else {
        footerPrevRef.current?.style.setProperty('--edge-pull', pullProgress.toFixed(3));
        footerNextRef.current?.style.setProperty('--edge-pull', '0');
      }

      if (edgeResetTimerRef.current) {
        window.clearTimeout(edgeResetTimerRef.current);
      }
      edgeResetTimerRef.current = window.setTimeout(() => {
        resetEdgeAcc();
      }, 220);

      if (Math.abs(edgeAccRef.current) >= 120) {
        resetEdgeAcc();
        onNavigateRef.current(atRightBound ? 'kontak' : 'keahlian');
      }
    };

    syncFrameId = window.requestAnimationFrame(() => {
      syncFrameId = 0;
      syncViewportMetrics();
    });

    const resizeObserver =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(scheduleSync)
        : null;

    if (resizeObserver) {
      resizeObserver.observe(viewport);
      resizeObserver.observe(track);
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    motionQuery.addEventListener('change', scheduleSync);

    viewport.addEventListener('scroll', scheduleSync, { passive: true });
    viewport.addEventListener('pointerdown', stopWheelLerp, { passive: true });
    viewport.addEventListener('touchstart', stopWheelLerp, { passive: true });
    window.addEventListener('wheel', handleWindowWheel, { passive: false });
    window.addEventListener('resize', scheduleSync);

    return () => {
      stopWheelLerp();
      resetEdgeAcc();
      if (syncFrameId) {
        window.cancelAnimationFrame(syncFrameId);
      }
      resizeObserver?.disconnect();
      motionQuery.removeEventListener('change', scheduleSync);
      viewport.removeEventListener('scroll', scheduleSync);
      viewport.removeEventListener('pointerdown', stopWheelLerp);
      viewport.removeEventListener('touchstart', stopWheelLerp);
      window.removeEventListener('wheel', handleWindowWheel);
      window.removeEventListener('resize', scheduleSync);
    };
  }, []);

  useEffect(() => {
    galleryRequestTokenRef.current += 1;
    selectedProjectRef.current = selectedProject;
    if (selectedProject) {
      targetScrollLeftRef.current = null;
      if (lerpFrameRef.current) {
        window.cancelAnimationFrame(lerpFrameRef.current);
        lerpFrameRef.current = 0;
      }
      selectedProject.images.forEach((item) => {
        const preload = new Image();
        preload.src = item.src;
      });
    }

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

  useEffect(() => {
    if (!selectedProject) return undefined;

    const handleEscape = (event) => {
      if (event.key !== 'Escape') return;
      const dialog = dialogRef.current;
      if (!dialog?.open) return;

      event.preventDefault();
      dialog.close();
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [selectedProject]);

  function scrollTrack(direction) {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;
    if ((direction > 0 && !canScrollNext) || (direction < 0 && !canScrollPrev)) return;

    targetScrollLeftRef.current = null;
    if (lerpFrameRef.current) {
      window.cancelAnimationFrame(lerpFrameRef.current);
      lerpFrameRef.current = 0;
    }

    const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    if (maxScrollLeft <= 0) return;

    const currentOffset = viewport.scrollLeft;
    const step = Math.max(viewport.clientWidth * 0.85, 320) * direction;
    const rawTarget = Math.min(maxScrollLeft, Math.max(0, currentOffset + step));

    const snapOffsets = Array.from(track.children, (child) =>
      Math.min(maxScrollLeft, Math.max(0, child.offsetLeft))
    );

    let targetLeft = rawTarget;
    if (snapOffsets.length > 0) {
      targetLeft = snapOffsets.reduce((closest, offset) =>
        Math.abs(offset - rawTarget) < Math.abs(closest - rawTarget) ? offset : closest
      );

      const roundedCurrent = Math.round(currentOffset);
      if (Math.round(targetLeft) === roundedCurrent) {
        const candidates = direction > 0 ? snapOffsets : [...snapOffsets].reverse();
        const nextOffset = candidates.find((offset) =>
          direction > 0 ? offset > roundedCurrent + 2 : offset < roundedCurrent - 2
        );
        if (nextOffset !== undefined) {
          targetLeft = nextOffset;
        }
      }
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    viewport.scrollTo({
      left: targetLeft,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  function handleTrackKeyDown(event) {
    if (event.target !== viewportRef.current) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollTrack(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollTrack(-1);
    }
  }

  function openProjectModal(project) {
    setSelectedProject(project);
    setActiveImageIdx(0);
  }

  function closeProjectModal() {
    galleryRequestTokenRef.current += 1;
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
    galleryRequestTokenRef.current += 1;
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

  async function handleGallerySelect(index) {
    if (!selectedProject || index === activeImageIdx) return;
    const targetImage = selectedProject.images[index];
    if (!targetImage) return;

    const requestToken = galleryRequestTokenRef.current + 1;
    galleryRequestTokenRef.current = requestToken;

    if (!failedSrcs[targetImage.src]) {
      const img = new Image();
      img.src = targetImage.src;
      await img.decode().catch(() => {});
    }

    if (
      galleryRequestTokenRef.current !== requestToken ||
      !dialogRef.current?.open
    ) {
      return;
    }

    runScopedViewTransition('modal-gallery', () => {
      setActiveImageIdx(index);
    });
  }

  function markImageFailed(src) {
    setFailedSrcs((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  }

  const currentModalImage = selectedProject
    ? selectedProject.images[activeImageIdx] || selectedProject.images[0]
    : null;

  return (
    <section id="proyek" className="section page-view projects-view">
      <div className="container">
        {/* Heading Block: Two-Tone Headline */}
        <div className="section-heading">
          <h1 className="section-headline">
            <span className="sr-only">Karya Web &amp; Eksperimen 3D</span>
            <span aria-hidden="true">
              {renderStaggerWords('Karya Web &', 0)}{' '}
              <span className="headline-accent marker-highlight">
                {renderStaggerWords('Eksperimen 3D', 3)}
              </span>
            </span>
          </h1>

          <p className="section-intro text-focus-reveal" style={{ '--text-step': 0 }}>
            Enam proyek pilihan dari ruang kerja kolaboratif hingga simulasi 3D di browser. Pilih Lihat Detail untuk meninjau galeri antarmuka dan arsitektur tiap proyek.
          </p>
        </div>

        {/* Toolbar Navigasi & Indikator Progres */}
        <div className="projects-toolbar page-stagger" style={{ '--step': 1 }}>
          <div className="projects-status">
            <p className="projects-position tabular-nums" aria-live="polite">
              <span className="sr-only">Halaman </span>
              <span key={activePage} className="projects-position-current">{activePage}</span>
              <span className="projects-position-sep" aria-hidden="true">/</span>
              <span className="sr-only"> dari </span>
              <span>{totalPages}</span>
            </p>

            <div className="projects-progress-track" aria-hidden="true">
              <div ref={progressRef} className="projects-progress-fill" />
            </div>
          </div>

          <div className="projects-nav-actions">
            <button
              ref={prevBtnRef}
              type="button"
              className="carousel-btn"
              aria-label="Proyek sebelumnya"
              disabled={!canScrollPrev}
              onClick={() => scrollTrack(-1)}
            >
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M13 8H3M7 4 3 8l4 4" />
              </svg>
            </button>

            <button
              ref={nextBtnRef}
              type="button"
              className="carousel-btn"
              aria-label="Proyek berikutnya"
              disabled={!canScrollNext}
              onClick={() => scrollTrack(1)}
            >
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </button>
          </div>
        </div>

        {/* Horizontal Scroll Strip 6 Kartu Proyek (Array of Objects + .map() dengan key unik) */}
        <div
          ref={viewportRef}
          className="projects-viewport page-stagger"
          style={{ '--step': 2 }}
          role="region"
          aria-label="Daftar proyek dapat digeser ke samping"
          tabIndex={0}
          onKeyDown={handleTrackKeyDown}
        >
          <div ref={trackRef} className="projects-track">
            {projects.map((project, index) => {
              const cover = project.images[0];
              const isCoverFailed = Boolean(failedSrcs[cover.src]);

              return (
                <div
                  key={project.id}
                  className="card-tray"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} dari ${projects.length}: ${project.title}`}
                >
                  <article className="card card-wash project-card">
                    <div className="project-thumb">
                      {!isCoverFailed ? (
                        <img
                          src={cover.src}
                          alt={`Tangkapan layar ${project.title}`}
                          width={640}
                          height={400}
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

                    <h2 className="card-title project-title">{project.title}</h2>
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

        <nav className="page-footer-nav page-stagger" style={{ '--step': 3 }} aria-label="Navigasi antar halaman">
          <a
            ref={footerPrevRef}
            href="#keahlian"
            className="page-nav-link page-nav-prev"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('keahlian');
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 8H3M7 4 3 8l4 4" />
            </svg>
            <span>Keahlian</span>
          </a>

          <a
            ref={footerNextRef}
            href="#kontak"
            className="page-nav-link page-nav-next"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('kontak');
            }}
          >
            <span>Hubungi Saya</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </a>
        </nav>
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
                        onClick={() => handleGallerySelect(index)}
                      >
                        {isCurrent && <span className="chip-active-pill" aria-hidden="true" />}
                        <span className="chip-label">{img.label}</span>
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
                  <svg className="btn-arrow-primary" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 8h10M9 4l4 4-4 4" />
                  </svg>
                  <svg className="btn-arrow-secondary" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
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
