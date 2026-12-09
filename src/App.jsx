import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import './App.css';
import Header from './Header';
import About from './About';
import Skills from './Skills';
import Projects from './Projects';
import CursorFollower from './CursorFollower';
import WaveCurtain from './WaveCurtain';
import RevealFooter from './RevealFooter';
import { renderStaggerWords, usePointerDepth } from './motionUtils';
import {
  EMAIL,
  GITHUB_URL,
  GITHUB_USERNAME,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
} from './profileData';

const PAGE_ORDER = ['home', 'tentang', 'keahlian', 'proyek', 'kontak'];
const PAGE_LABELS = {
  home: 'Beranda',
  tentang: 'Tentang',
  keahlian: 'Keahlian',
  proyek: 'Proyek',
  kontak: 'Kontak',
};
const PAGE_TITLES = {
  home: 'Hizbullah Hasan Ibrahim — Portofolio',
  tentang: 'Tentang — Hizbullah Hasan Ibrahim',
  keahlian: 'Keahlian — Hizbullah Hasan Ibrahim',
  proyek: 'Proyek — Hizbullah Hasan Ibrahim',
  kontak: 'Kontak — Hizbullah Hasan Ibrahim',
};

const contactChannels = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    value: WHATSAPP_DISPLAY,
    href: WHATSAPP_URL,
    ariaLabel: `Hubungi via WhatsApp di ${WHATSAPP_DISPLAY}`,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5Z" />
        <path d="M9.4 8.8c.2-.4.4-.4.7-.4h.6c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.2.3-.1.5.4.8 1.2 1.6 2 2 .2.1.4 0 .5-.1l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.6c0 .3 0 .5-.4.7-.6.4-1.6.6-2.8.1-1.5-.6-3.3-2.4-3.9-3.9-.5-1.2-.3-2.2.1-2.8Z" />
      </svg>
    ),
  },
  {
    id: 'instagram',
    label: 'Instagram',
    value: INSTAGRAM_HANDLE,
    href: INSTAGRAM_URL,
    ariaLabel: `Kunjungi Instagram ${INSTAGRAM_HANDLE}`,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.25" cy="6.75" r="0.85" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: 'github',
    label: 'GitHub',
    value: `@${GITHUB_USERNAME}`,
    href: GITHUB_URL,
    ariaLabel: `Buka profil GitHub @${GITHUB_USERNAME}`,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21" />
      </svg>
    ),
  },
];

// Durasi fase Wave Curtain (ms)
const CURTAIN_COVER_MS = 420;
const CURTAIN_HOLD_MS = 150;
const CURTAIN_REVEAL_MS = 560;

const THEME_STORAGE_KEY = 'hizhi-theme';

function getInitialTheme() {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.dataset.theme;
    if (attr === 'dark' || attr === 'light') return attr;
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Abaikan jika storage diblokir
  }
  if (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

function getPageFromHash() {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  return PAGE_ORDER.includes(hash) ? hash : 'home';
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [activePage, setActivePage] = useState(() => getPageFromHash());
  const [projectsEntryEdge, setProjectsEntryEdge] = useState('start');
  const [aboutEntryEdge, setAboutEntryEdge] = useState('start');
  const [copyStatus, setCopyStatus] = useState('idle');
  const [curtain, setCurtain] = useState(null);
  const [enteredByWave, setEnteredByWave] = useState(false);
  const [enterDirection, setEnterDirection] = useState('forward');

  const copyTimerRef = useRef(null);
  const mainRef = useRef(null);
  const closingCardRef = useRef(null);
  usePointerDepth(closingCardRef, activePage === 'kontak');

  const themeRef = useRef(theme);
  const themeVtTokenRef = useRef(0);
  const themeTimerRef = useRef(null);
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
    themeRef.current = theme;
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const colorQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleSystemThemeChange = (event) => {
      try {
        const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (stored === 'dark' || stored === 'light') return;
      } catch {
        // lanjut gunakan preferensi sistem
      }
      const nextTheme = event.matches ? 'dark' : 'light';
      document.documentElement.dataset.theme = nextTheme;
      setTheme(nextTheme);
    };

    const handleStorageSync = (event) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      if (event.newValue === 'dark' || event.newValue === 'light') {
        document.documentElement.dataset.theme = event.newValue;
        setTheme(event.newValue);
      } else {
        const fallback = colorQuery.matches ? 'dark' : 'light';
        document.documentElement.dataset.theme = fallback;
        setTheme(fallback);
      }
    };

    colorQuery.addEventListener('change', handleSystemThemeChange);
    window.addEventListener('storage', handleStorageSync);
    return () => {
      colorQuery.removeEventListener('change', handleSystemThemeChange);
      window.removeEventListener('storage', handleStorageSync);
    };
  }, []);

  useEffect(() => {
    return () => {
      clearWaveTimers();
      delete document.documentElement.dataset.transitionDir;
      if (document.documentElement.dataset.vtScope === 'theme') {
        delete document.documentElement.dataset.vtScope;
      }
      document.documentElement.classList.remove('is-theme-transitioning');
      document.documentElement.style.removeProperty('--theme-x');
      document.documentElement.style.removeProperty('--theme-y');
      document.documentElement.style.removeProperty('--theme-r');
      document.documentElement.style.removeProperty('--page-pull');
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
      if (wheelResetTimerRef.current) {
        clearTimeout(wheelResetTimerRef.current);
      }
      if (themeTimerRef.current) {
        clearTimeout(themeTimerRef.current);
      }
    };
  }, [clearWaveTimers]);

  const toggleTheme = useCallback((event) => {
    const nextTheme = themeRef.current === 'dark' ? 'light' : 'dark';
    themeRef.current = nextTheme;

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Abaikan jika storage diblokir
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const transitionAlreadyActive =
      document.documentElement.hasAttribute('data-transition-dir') ||
      document.documentElement.hasAttribute('data-vt-scope');

    if (prefersReduced) {
      document.documentElement.dataset.theme = nextTheme;
      setTheme(nextTheme);
      return;
    }

    if (
      typeof document.startViewTransition === 'function' &&
      !transitionAlreadyActive
    ) {
      const triggerEl =
        event?.currentTarget instanceof Element ? event.currentTarget : null;
      const rect = triggerEl?.getBoundingClientRect();
      const x = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.5;
      const y = rect ? rect.top + rect.height * 0.5 : 32;
      const r = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const rootStyle = document.documentElement.style;
      rootStyle.setProperty('--theme-x', `${x.toFixed(1)}px`);
      rootStyle.setProperty('--theme-y', `${y.toFixed(1)}px`);
      rootStyle.setProperty('--theme-r', `${Math.ceil(r)}px`);

      const token = themeVtTokenRef.current + 1;
      themeVtTokenRef.current = token;
      document.documentElement.dataset.vtScope = 'theme';

      const transition = document.startViewTransition(() => {
        flushSync(() => {
          document.documentElement.dataset.theme = nextTheme;
          setTheme(nextTheme);
        });
      });

      transition.finished
        .catch(() => {})
        .finally(() => {
          if (themeVtTokenRef.current === token) {
            delete document.documentElement.dataset.vtScope;
            rootStyle.removeProperty('--theme-x');
            rootStyle.removeProperty('--theme-y');
            rootStyle.removeProperty('--theme-r');
          }
        });
      return;
    }

    if (themeTimerRef.current) {
      window.clearTimeout(themeTimerRef.current);
    }
    document.documentElement.classList.add('is-theme-transitioning');
    document.documentElement.dataset.theme = nextTheme;
    setTheme(nextTheme);
    themeTimerRef.current = window.setTimeout(() => {
      document.documentElement.classList.remove('is-theme-transitioning');
      themeTimerRef.current = null;
    }, 380);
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

      const nextProjectsEdge = targetPage === 'proyek' ? entryEdge : 'start';
      const nextAboutEdge = targetPage === 'tentang' ? entryEdge : 'start';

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
        setProjectsEntryEdge(nextProjectsEdge);
        setAboutEntryEdge(nextAboutEdge);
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
        setProjectsEntryEdge(nextProjectsEdge);
        setAboutEntryEdge(nextAboutEdge);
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
        setProjectsEntryEdge(nextProjectsEdge);
        setAboutEntryEdge(nextAboutEdge);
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
        (activePageRef.current === 'kontak' && nextHashPage === 'proyek') ||
        (activePageRef.current === 'keahlian' && nextHashPage === 'tentang')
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
      if (
        activePageRef.current === 'proyek' ||
        (activePageRef.current === 'tentang' &&
          !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      ) {
        return;
      }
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
          entryEdge:
            (currentPage === 'kontak' && targetPage === 'proyek') ||
            (currentPage === 'keahlian' && targetPage === 'tentang')
              ? 'end'
              : 'start',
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
      <CursorFollower activePage={activePage} theme={theme} />
      <WaveCurtain
        curtain={curtain}
        coverMs={CURTAIN_COVER_MS}
        revealMs={CURTAIN_REVEAL_MS}
      />
      <Header
        activePage={activePage}
        onNavigate={navigateTo}
        mainRef={mainRef}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {activePage !== 'home' && (
        <main
          ref={mainRef}
          id="main-content"
          className={`page-main page-main-${activePage}`}
          tabIndex={-1}
        >
          {activePage === 'tentang' && (
            <About onNavigate={navigateTo} initialEdge={aboutEntryEdge} />
          )}
          {activePage === 'keahlian' && (
            <Skills onNavigate={navigateTo} theme={theme} />
          )}
          {activePage === 'proyek' && (
            <Projects onNavigate={navigateTo} initialEdge={projectsEntryEdge} />
          )}
          {activePage === 'kontak' && (
            <>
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
                      Untuk kebutuhan magang, kerja sama pengembangan front-end, atau diskusi seputar karya di atas, silakan kirim email atau hubungi kanal di bawah.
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

                    <ul className="contact-channels page-stagger" style={{ '--step': 2 }} aria-label="Kanal kontak cepat">
                      {contactChannels.map((channel) => (
                        <li key={channel.id} className="contact-channel-item">
                          <a
                            href={channel.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="contact-channel-link"
                            aria-label={channel.ariaLabel}
                          >
                            <span className="contact-channel-icon" aria-hidden="true">
                              {channel.icon}
                            </span>
                            <span className="contact-channel-text">
                              <span className="contact-channel-label">{channel.label}</span>
                              <span className="contact-channel-value">{channel.value}</span>
                            </span>
                            <span className="contact-channel-arrow" aria-hidden="true">
                              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" />
                              </svg>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>

                    <span className="sr-only" aria-live="polite">
                      {isCopied
                        ? `Alamat email ${EMAIL} disalin ke papan klip.`
                        : isCopyError
                          ? `Penyalinan otomatis gagal. Alamat email: ${EMAIL}.`
                          : ''}
                    </span>
                  </div>

                  <nav className="page-footer-nav page-stagger" style={{ '--step': 3 }} aria-label="Navigasi antar halaman">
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

                    <span className="contact-reveal-hint" aria-hidden="true">
                      Gulir ke bawah
                    </span>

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
                </div>
              </section>
              <RevealFooter onNavigate={navigateTo} />
            </>
          )}
        </main>
      )}
    </div>
  );
}

export default App;
