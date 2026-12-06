import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import './App.css';
import Header from './Header';
import About from './About';
import Projects from './Projects';
import { renderStaggerWords } from './motionUtils';

const EMAIL = 'hasanjo365@gmail.com';
const GITHUB_URL = 'https://github.com/HizbullahHasanIbrahim';
const PAGE_ORDER = ['home', 'tentang', 'proyek', 'kontak'];
const PAGE_TITLES = {
  home: 'Hizbullah Hasan Ibrahim — Portofolio',
  tentang: 'Tentang — Hizbullah Hasan Ibrahim',
  proyek: 'Proyek — Hizbullah Hasan Ibrahim',
  kontak: 'Kontak — Hizbullah Hasan Ibrahim',
};

function getPageFromHash() {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  return PAGE_ORDER.includes(hash) ? hash : 'home';
}

function App() {
  const [activePage, setActivePage] = useState(() => getPageFromHash());
  const [projectsEntryEdge, setProjectsEntryEdge] = useState('start');
  const [copyStatus, setCopyStatus] = useState('idle');
  const copyTimerRef = useRef(null);
  const mainRef = useRef(null);
  const activePageRef = useRef(getPageFromHash());
  const hasNavigatedRef = useRef(false);
  const transitionTokenRef = useRef(0);
  const lastNavTimeRef = useRef(0);
  const isTransitioningRef = useRef(false);
  const wheelAccRef = useRef(0);
  const wheelResetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      if (wheelResetTimerRef.current) {
        clearTimeout(wheelResetTimerRef.current);
      }
    };
  }, []);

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
      if (wheelResetTimerRef.current) {
        clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }

      if (updateHash) {
        window.history.pushState(null, '', `#${targetPage}`);
      }

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion || typeof document.startViewTransition !== 'function') {
        isTransitioningRef.current = false;
        setProjectsEntryEdge(nextEdge);
        setActivePage(targetPage);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      const token = transitionTokenRef.current + 1;
      transitionTokenRef.current = token;
      isTransitioningRef.current = true;
      document.documentElement.dataset.transitionDir = direction;

      const transition = document.startViewTransition(() => {
        flushSync(() => {
          setProjectsEntryEdge(nextEdge);
          setActivePage(targetPage);
        });
        window.scrollTo({ top: 0, behavior: 'instant' });
      });

      transition.finished
        .catch(() => {})
        .finally(() => {
          if (transitionTokenRef.current === token) {
            isTransitioningRef.current = false;
            delete document.documentElement.dataset.transitionDir;
          }
        });
    },
    []
  );

  useEffect(() => {
    const handlePopState = () => {
      const nextHashPage = getPageFromHash();
      const entryEdge =
        activePageRef.current === 'kontak' && nextHashPage === 'proyek'
          ? 'end'
          : 'start';
      navigateTo(nextHashPage, { updateHash: false, entryEdge });
    };

    const handleHashChange = () => {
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
      if (isTransitioningRef.current || now - lastNavTimeRef.current < 800) {
        event.preventDefault();
        return;
      }

      if (wheelAccRef.current !== 0 && Math.sign(delta) !== Math.sign(wheelAccRef.current)) {
        wheelAccRef.current = 0;
      }
      wheelAccRef.current += delta;

      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccRef.current = 0;
        wheelResetTimerRef.current = null;
      }, 180);

      event.preventDefault();

      if (Math.abs(wheelAccRef.current) >= 60) {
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
    <>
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
                <div className="closing-card">
                  <h1 className="closing-headline">
                    <span className="sr-only">Mari Diskusikan Proyek Web Anda</span>
                    <span aria-hidden="true">
                      {renderStaggerWords('Mari Diskusikan Proyek Web Anda', 0)}
                    </span>
                  </h1>

                  <p className="closing-intro page-stagger" style={{ '--step': 0 }}>
                    Untuk kebutuhan magang, kerja sama pengembangan front-end, atau pertanyaan teknis seputar karya di atas, silakan hubungi saya via email atau salin alamat email di bawah.
                  </p>

                  <div className="closing-actions page-stagger" style={{ '--step': 1 }}>
                    <a href={`mailto:${EMAIL}`} className="btn-primary-on-sky">
                      <span>Kirim Email</span>
                      <span className="btn-arrow-disc" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 8h10M9 4l4 4-4 4" />
                        </svg>
                      </span>
                    </a>

                    <button
                      type="button"
                      className={`btn-secondary btn-copy-email ${isCopied ? 'is-copied' : ''}`}
                      onClick={handleCopyEmail}
                    >
                      {isCopied && (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                        </svg>
                      )}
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
    </>
  );
}

export default App;
