import { useCallback, useEffect, useRef, useState } from 'react';
import './App.css';
import Header from './Header';
import About from './About';
import Projects from './Projects';
import CursorFollower from './CursorFollower';
import WaveCurtain from './WaveCurtain';
import { renderStaggerWords, usePointerDepth } from './motionUtils';
import { EMAIL, GITHUB_URL } from './profileData';

const PAGE_ORDER = ['home', 'tentang', 'proyek', 'kontak'];
const PAGE_LABELS = {
  home: 'Beranda',
  tentang: 'Tentang',
  proyek: 'Proyek',
  kontak: 'Kontak',
};
const PAGE_TITLES = {
  home: 'Hizbullah Hasan Ibrahim — Portofolio',
  tentang: 'Tentang — Hizbullah Hasan Ibrahim',
  proyek: 'Proyek — Hizbullah Hasan Ibrahim',
  kontak: 'Kontak — Hizbullah Hasan Ibrahim',
};

// Durasi fase Wave Curtain (ms)
const CURTAIN_COVER_MS = 420;
const CURTAIN_HOLD_MS = 150;
const CURTAIN_REVEAL_MS = 560;

function getPageFromHash() {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  return PAGE_ORDER.includes(hash) ? hash : 'home';
}

function App() {
  const [activePage, setActivePage] = useState(() => getPageFromHash());
  const [projectsEntryEdge, setProjectsEntryEdge] = useState('start');
  const [copyStatus, setCopyStatus] = useState('idle');
  const [curtain, setCurtain] = useState(null);
  const [enteredByWave, setEnteredByWave] = useState(false);
  const [enterDirection, setEnterDirection] = useState('forward');

  const copyTimerRef = useRef(null);
  const mainRef = useRef(null);
  const closingCardRef = useRef(null);
  usePointerDepth(closingCardRef, activePage === 'kontak');

  const activePageRef = useRef(getPageFromHash());
  const hasNavigatedRef = useRef(false);
  const transitionTokenRef = useRef(0);
  const waveTimersRef = useRef([]);
  const lastNavTimeRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const wheelAccRef = useRef(0);
  const wheelResetTimerRef = useRef(null);

  const clearWaveTimers = useCallback(() => {
    waveTimersRef.current.forEach((timerId) => window.clearTimeout(timerId));
    waveTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearWaveTimers();
      delete document.documentElement.dataset.transitionDir;
      document.documentElement.style.removeProperty('--page-pull');
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      if (wheelResetTimerRef.current) {
        clearTimeout(wheelResetTimerRef.current);
      }
    };
  }, [clearWaveTimers]);

  useEffect(() => {
    activePageRef.current = activePage;
    document.title = PAGE_TITLES[activePage] || PAGE_TITLES.home;

    if (!hasNavigatedRef.current) return;

    const focusTarget = mainRef.current || document.getElementById('main-content');
    focusTarget?.focus({ preventScroll: true });
  }, [activePage]);

  const navigateTo = useCallback(
    (targetPage, { updateHash = true, entryEdge = 'start' } = {}) => {
      if (!PAGE_ORDER.includes(targetPage)) return;
      const current = activePageRef.current;
      if (targetPage === current) return;

      const direction =
        PAGE_ORDER.indexOf(targetPage) >= PAGE_ORDER.indexOf(current)
          ? 'forward'
          : 'backward';

      const nextEdge = targetPage === 'proyek' ? entryEdge : 'start';

      activePageRef.current = targetPage;
      hasNavigatedRef.current = true;
      lastNavTimeRef.current = performance.now();
      wheelAccRef.current = 0;
      document.documentElement.style.setProperty('--page-pull', '0');
      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }

      if (updateHash) {
        window.history.pushState(null, '', `#${targetPage}`);
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        clearWaveTimers();
        isTransitioningRef.current = false;
        delete document.documentElement.dataset.transitionDir;
        setCurtain(null);
        setEnteredByWave(false);
        setEnterDirection(direction);
        setProjectsEntryEdge(nextEdge);
        setActivePage(targetPage);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      const token = transitionTokenRef.current + 1;
      transitionTokenRef.current = token;
      const wasTransitioning = isTransitioningRef.current;
      clearWaveTimers();
      isTransitioningRef.current = true;
      document.documentElement.dataset.transitionDir = direction;

      const label = PAGE_LABELS[targetPage] || '';

      // Jika navigasi baru dipicu saat tirai sebelumnya masih aktif, langsung tukar & buka mulus
      if (wasTransitioning) {
        setEnteredByWave(true);
        setEnterDirection(direction);
        setProjectsEntryEdge(nextEdge);
        setActivePage(targetPage);
        window.scrollTo({ top: 0, behavior: 'instant' });
        setCurtain((prev) => ({
          id: prev ? prev.id : token,
          phase: 'reveal',
          direction,
          label,
        }));

        const finishTimer = window.setTimeout(() => {
          if (transitionTokenRef.current !== token) return;
          isTransitioningRef.current = false;
          delete document.documentElement.dataset.transitionDir;
          setCurtain(null);
        }, CURTAIN_REVEAL_MS);

        waveTimersRef.current = [finishTimer];
        return;
      }

      setCurtain({
        id: token,
        phase: 'cover',
        direction,
        label,
      });

      const swapTimer = window.setTimeout(() => {
        if (transitionTokenRef.current !== token) return;
        setEnteredByWave(true);
        setEnterDirection(direction);
        setProjectsEntryEdge(nextEdge);
        setActivePage(targetPage);
        window.scrollTo({ top: 0, behavior: 'instant' });
        setCurtain((prev) =>
          prev && prev.id === token ? { ...prev, phase: 'hold' } : prev
        );
      }, CURTAIN_COVER_MS);

      const revealTimer = window.setTimeout(() => {
        if (transitionTokenRef.current !== token) return;
        setCurtain((prev) =>
          prev && prev.id === token ? { ...prev, phase: 'reveal' } : prev
        );
      }, CURTAIN_COVER_MS + CURTAIN_HOLD_MS);

      const finishTimer = window.setTimeout(() => {
        if (transitionTokenRef.current !== token) return;
        isTransitioningRef.current = false;
        delete document.documentElement.dataset.transitionDir;
        setCurtain(null);
      }, CURTAIN_COVER_MS + CURTAIN_HOLD_MS + CURTAIN_REVEAL_MS);

      waveTimersRef.current = [swapTimer, revealTimer, finishTimer];
    },
    [clearWaveTimers]
  );

  useEffect(() => {
    const handlePopState = () => {
      if (window.location.hash.toLowerCase() === '#main-content') return;
      const nextHashPage = getPageFromHash();
      const entryEdge =
        activePageRef.current === 'kontak' && nextHashPage === 'proyek'
          ? 'end'
          : 'start';
      navigateTo(nextHashPage, { updateHash: false, entryEdge });
    };

    const handleHashChange = () => {
      if (window.location.hash.toLowerCase() === '#main-content') return;
      navigateTo(getPageFromHash(), { updateHash: false, entryEdge: 'start' });
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [navigateTo]);

  useEffect(() => {
    const resetWheelAccumulator = () => {
      wheelAccRef.current = 0;
      document.documentElement.style.setProperty('--page-pull', '0');
      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }
    };

    const handlePageWheel = (event) => {
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      if (activePageRef.current === 'proyek') return;
      if (
        document.querySelector('dialog[open]') ||
        document.getElementById('mobile-nav') ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;

      let delta = event.deltaY;
      if (event.deltaMode === 1) {
        delta *= 16;
      } else if (event.deltaMode === 2) {
        delta *= window.innerHeight;
      }
      if (Math.abs(delta) < 1) return;

      const atTop = window.scrollY <= 2;
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;

      if ((delta > 0 && !atBottom) || (delta < 0 && !atTop)) {
        resetWheelAccumulator();
        return;
      }

      const currentIdx = PAGE_ORDER.indexOf(activePageRef.current);
      const nextIdx = currentIdx + (delta > 0 ? 1 : -1);
      if (currentIdx === -1 || nextIdx < 0 || nextIdx >= PAGE_ORDER.length) {
        resetWheelAccumulator();
        return;
      }

      const now = performance.now();
      if (
        isTransitioningRef.current ||
        now - lastNavTimeRef.current <
          CURTAIN_COVER_MS + CURTAIN_HOLD_MS + CURTAIN_REVEAL_MS + 120
      ) {
        event.preventDefault();
        return;
      }

      if (wheelAccRef.current !== 0 && Math.sign(delta) !== Math.sign(wheelAccRef.current)) {
        wheelAccRef.current = 0;
      }
      wheelAccRef.current += delta;

      const pull = Math.max(-1, Math.min(1, wheelAccRef.current / 120));
      document.documentElement.style.setProperty('--page-pull', pull.toFixed(3));

      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        resetWheelAccumulator();
      }, 200);

      event.preventDefault();

      if (Math.abs(wheelAccRef.current) >= 120) {
        const currentPage = PAGE_ORDER[currentIdx];
        const targetPage = PAGE_ORDER[nextIdx];
        resetWheelAccumulator();
        navigateTo(targetPage, {
          entryEdge: currentPage === 'kontak' && targetPage === 'proyek' ? 'end' : 'start',
        });
      }
    };

    window.addEventListener('wheel', handlePageWheel, { passive: false });
    return () => {
      resetWheelAccumulator();
      window.removeEventListener('wheel', handlePageWheel);
    };
  }, [navigateTo]);

  async function handleCopyEmail() {
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable');
      }
      await navigator.clipboard.writeText(EMAIL);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }

    copyTimerRef.current = setTimeout(() => {
      setCopyStatus('idle');
      copyTimerRef.current = null;
    }, 2000);
  }

  const isCopied = copyStatus === 'copied';
  const isCopyError = copyStatus === 'error';

  return (
    <div
      className="app-shell"
      data-entered-by-wave={enteredByWave ? 'true' : 'false'}
      data-enter-dir={enterDirection}
    >
      <CursorFollower activePage={activePage} />
      <WaveCurtain
        curtain={curtain}
        coverMs={CURTAIN_COVER_MS}
        revealMs={CURTAIN_REVEAL_MS}
      />
      <Header activePage={activePage} onNavigate={navigateTo} mainRef={mainRef} />

      {activePage !== 'home' && (
        <main
          ref={mainRef}
          id="main-content"
          className={`page-main page-main-${activePage}`}
          tabIndex={-1}
        >
          {activePage === 'tentang' && <About onNavigate={navigateTo} />}
          {activePage === 'proyek' && (
            <Projects onNavigate={navigateTo} initialEdge={projectsEntryEdge} />
          )}
          {activePage === 'kontak' && (
            <section id="kontak" className="page-view contact-view">
              <div className="container">
                <div ref={closingCardRef} className="closing-card">
                  <h1 className="closing-headline">
                    <span className="sr-only">Mari Diskusikan Proyek Web Anda</span>
                    <span aria-hidden="true">
                      {renderStaggerWords('Mari Diskusikan Proyek Web Anda', 0)}
                    </span>
                  </h1>

                  <p className="closing-intro text-focus-reveal" style={{ '--text-step': 0 }}>
                    Untuk kebutuhan magang, kerja sama pengembangan front-end, atau pertanyaan teknis seputar karya di atas, silakan hubungi saya via email atau salin alamat email di bawah.
                  </p>

                  <div className="closing-actions page-stagger" style={{ '--step': 1 }}>
                    <a href={`mailto:${EMAIL}`} className="btn-primary-on-sky">
                      <span>Kirim Email</span>
                      <span className="btn-arrow-disc" aria-hidden="true">
                        <svg className="btn-arrow-primary" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 8h10M9 4l4 4-4 4" />
                        </svg>
                        <svg className="btn-arrow-secondary" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 8h10M9 4l4 4-4 4" />
                        </svg>
                      </span>
                    </a>

                    <button
                      type="button"
                      className={`btn-secondary btn-copy-email ${isCopied ? 'is-copied' : ''}`}
                      onClick={handleCopyEmail}
                    >
                      <span className="btn-copy-icon" aria-hidden="true">
                        {isCopied ? (
                          <svg className="icon-check" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                          </svg>
                        ) : (
                          <svg className="icon-clipboard" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="5" y="4.5" width="8" height="9.5" rx="1.5" />
                            <path d="M11 4.5V3.5A1.5 1.5 0 0 0 9.5 2h-5A1.5 1.5 0 0 0 3 3.5v7A1.5 1.5 0 0 0 4.5 12H5" />
                          </svg>
                        )}
                      </span>
                      <span>
                        {isCopied
                          ? 'Email Tersalin'
                          : isCopyError
                            ? EMAIL
                            : 'Salin Email'}
                      </span>
                    </button>
                  </div>

                  <span className="sr-only" aria-live="polite">
                    {isCopied
                      ? `Alamat email ${EMAIL} disalin ke papan klip.`
                      : isCopyError
                        ? `Penyalinan otomatis gagal. Alamat email: ${EMAIL}.`
                        : ''}
                  </span>
                </div>

                <nav className="page-footer-nav page-stagger" style={{ '--step': 2 }} aria-label="Navigasi antar halaman">
                  <a
                    href="#proyek"
                    className="page-nav-link page-nav-prev"
                    onClick={(event) => {
                      event.preventDefault();
                      navigateTo('proyek');
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M13 8H3M7 4 3 8l4 4" />
                    </svg>
                    <span>Proyek</span>
                  </a>

                  <a
                    href="#home"
                    className="page-nav-link page-nav-next"
                    onClick={(event) => {
                      event.preventDefault();
                      navigateTo('home');
                    }}
                  >
                    <span>Beranda</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 8h10M9 4l4 4-4 4" />
                    </svg>
                  </a>
                </nav>

                <footer className="footer-bar page-stagger" style={{ '--step': 3 }}>
                  <p className="footer-copyright">
                    &copy; 2026 Hizbullah Hasan Ibrahim
                  </p>

                  <div className="footer-links">
                    <a
                      href={GITHUB_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="footer-link"
                    >
                      GitHub
                    </a>
                  </div>
                </footer>
              </div>
            </section>
          )}
        </main>
      )}
    </div>
  );
}

export default App;