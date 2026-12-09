import { useEffect, useRef } from 'react';
import {
  EMAIL,
  GITHUB_URL,
  GITHUB_USERNAME,
  profile,
  socialChannels,
} from './profileData';

const footerMenu = [
  { id: 'home', label: 'Beranda', href: '#home' },
  { id: 'tentang', label: 'Tentang', href: '#tentang' },
  { id: 'keahlian', label: 'Keahlian', href: '#keahlian' },
  { id: 'proyek', label: 'Proyek', href: '#proyek' },
  { id: 'kontak', label: 'Kontak', href: '#kontak' },
];

const footerSocials = socialChannels;

const displayChars = Array.from(profile.displayWord || profile.brand);

export default function RevealFooter({ onNavigate }) {
  const footerRef = useRef(null);
  const wordmarkRef = useRef(null);
  const letterRefs = useRef([]);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl) return undefined;

    const stickyQuery = window.matchMedia('(min-width: 768px) and (min-height: 620px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;
    let targetProgress = 0;
    let currentProgress = 0;

    const computeTarget = () => {
      const footerHeight = footerEl.offsetHeight || 1;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      if (maxScroll <= 2) return 1;
      const revealStart = Math.max(0, maxScroll - footerHeight);
      return Math.min(
        1,
        Math.max(
          0,
          (window.scrollY - revealStart) / Math.max(1, maxScroll - revealStart)
        )
      );
    };

    const applyReveal = (value) => {
      const eased = 1 - (1 - value) ** 3;
      footerEl.style.setProperty('--footer-reveal', eased.toFixed(4));
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      const diff = targetProgress - currentProgress;
      if (Math.abs(diff) < 0.0008) {
        currentProgress = targetProgress;
        applyReveal(currentProgress);
        rafId = 0;
        return;
      }
      currentProgress += diff * 0.12;
      applyReveal(currentProgress);
      rafId = window.requestAnimationFrame(tick);
    };

    const syncImmediate = () => {
      stopLoop();
      if (!stickyQuery.matches || motionQuery.matches) {
        footerEl.style.removeProperty('--footer-reveal');
        return;
      }
      targetProgress = computeTarget();
      currentProgress = targetProgress;
      applyReveal(currentProgress);
    };

    const handleScroll = () => {
      if (!stickyQuery.matches || motionQuery.matches) return;
      targetProgress = computeTarget();
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    syncImmediate();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', syncImmediate);
    stickyQuery.addEventListener('change', syncImmediate);
    motionQuery.addEventListener('change', syncImmediate);

    return () => {
      stopLoop();
      footerEl.style.removeProperty('--footer-reveal');
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', syncImmediate);
      stickyQuery.removeEventListener('change', syncImmediate);
      motionQuery.removeEventListener('change', syncImmediate);
    };
  }, []);

  useEffect(() => {
    const wordmarkEl = wordmarkRef.current;
    if (!wordmarkEl) return undefined;

    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const states = displayChars.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    let rafId = 0;
    let isHovering = false;
    let pointerX = 0;
    let pointerY = 0;

    const isEligible = () => pointerQuery.matches && !motionQuery.matches;

    const resetLetters = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      isHovering = false;
      states.forEach((state, index) => {
        state.x = 0;
        state.y = 0;
        state.vx = 0;
        state.vy = 0;
        letterRefs.current[index]?.style.removeProperty('transform');
      });
    };

    const tick = () => {
      const rect = wordmarkEl.getBoundingClientRect();
      const radius = Math.max(180, rect.width * 0.24);
      const maxPush = Math.min(42, rect.width * 0.038);
      let keepRunning = false;

      for (let index = 0; index < states.length; index += 1) {
        const element = letterRefs.current[index];
        if (!element) continue;

        const state = states[index];
        const letterX = element.offsetLeft + element.offsetWidth * 0.5;
        const letterY = element.offsetTop + element.offsetHeight * 0.5;
        let targetX = 0;
        let targetY = 0;

        if (isHovering) {
          const dx = letterX - pointerX;
          const dy = letterY - pointerY;
          const distance = Math.hypot(dx, dy);
          if (distance < radius && distance > 0.01) {
            const force = (1 - distance / radius) ** 2;
            const push = maxPush * force;
            targetX = (dx / distance) * push;
            targetY = (dy / distance) * push * 0.72;
          }
        }

        state.vx = (state.vx + (targetX - state.x) * 0.14) * 0.78;
        state.vy = (state.vy + (targetY - state.y) * 0.14) * 0.78;
        state.x += state.vx;
        state.y += state.vy;

        if (
          Math.abs(targetX - state.x) > 0.08 ||
          Math.abs(targetY - state.y) > 0.08 ||
          Math.abs(state.vx) > 0.08 ||
          Math.abs(state.vy) > 0.08
        ) {
          keepRunning = true;
          element.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0)`;
        } else {
          state.x = targetX;
          state.y = targetY;
          state.vx = 0;
          state.vy = 0;
          if (targetX === 0 && targetY === 0) {
            element.style.removeProperty('transform');
          } else {
            element.style.transform = `translate3d(${targetX.toFixed(2)}px, ${targetY.toFixed(2)}px, 0)`;
          }
        }
      }

      if (keepRunning) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event) => {
      if (!isEligible()) return;
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      const rect = wordmarkEl.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      isHovering = true;
      startLoop();
    };

    const handlePointerLeave = () => {
      if (!isHovering && !rafId) return;
      isHovering = false;
      startLoop();
    };

    const handlePreferenceChange = () => {
      if (!isEligible()) resetLetters();
    };

    wordmarkEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    wordmarkEl.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);
    pointerQuery.addEventListener('change', handlePreferenceChange);
    motionQuery.addEventListener('change', handlePreferenceChange);

    return () => {
      resetLetters();
      wordmarkEl.removeEventListener('pointermove', handlePointerMove);
      wordmarkEl.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      pointerQuery.removeEventListener('change', handlePreferenceChange);
      motionQuery.removeEventListener('change', handlePreferenceChange);
    };
  }, []);

  function handleBackToTop() {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }

  function handleMenuClick(event, pageId) {
    event.preventDefault();
    if (pageId === 'kontak') {
      handleBackToTop();
      return;
    }
    onNavigate(pageId);
  }

  function handleFooterFocus(event) {
    if (!event.target.matches(':focus-visible')) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }

  return (
    <footer
      ref={footerRef}
      className="reveal-footer"
      aria-label="Footer situs"
      onFocusCapture={handleFooterFocus}
    >
      <div className="reveal-footer-inner">
        <div className="reveal-footer-grid">
          <div className="reveal-footer-col">
            <h2 className="reveal-footer-heading">Menu</h2>
            <ul className="reveal-footer-list">
              {footerMenu.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    className="reveal-footer-link"
                    onClick={(event) => handleMenuClick(event, item.id)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="reveal-footer-col">
            <h2 className="reveal-footer-heading">Sosial</h2>
            <ul className="reveal-footer-list">
              {footerSocials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="reveal-footer-link"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="reveal-footer-col">
            <h2 className="reveal-footer-heading">Kontak</h2>
            <ul className="reveal-footer-list">
              <li>
                <a href={`mailto:${EMAIL}`} className="reveal-footer-link">
                  {EMAIL}
                </a>
              </li>
              {socialChannels
                .filter((channel) => channel.id !== 'github')
                .map((channel) => (
                  <li key={channel.id}>
                    <a
                      href={channel.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="reveal-footer-link"
                    >
                      {channel.value}
                    </a>
                  </li>
                ))}
              <li>
                <span className="reveal-footer-meta">{profile.location}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="reveal-footer-wordmark-wrap" aria-hidden="true">
          <div ref={wordmarkRef} className="reveal-footer-wordmark">
            {displayChars.map((char, index) => (
              <span
                key={`${char}-${index}`}
                ref={(element) => {
                  letterRefs.current[index] = element;
                }}
                className="reveal-footer-char"
              >
                {char}
              </span>
            ))}
          </div>
        </div>

        <div className="reveal-footer-bottom">
          <p className="reveal-footer-copy">
            &copy; 2026 {profile.firstName} {profile.lastName}
          </p>

          <div className="reveal-footer-bottom-actions">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="reveal-footer-sublink"
            >
              @{GITHUB_USERNAME}
            </a>

            <button
              type="button"
              className="reveal-footer-top-btn"
              onClick={handleBackToTop}
            >
              <span>Kembali ke atas</span>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 13V3M4 7l4-4 4 4" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
