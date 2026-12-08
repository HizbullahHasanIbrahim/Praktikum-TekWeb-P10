import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { renderStaggerWords } from './motionUtils';
import { coreSkills } from './profileData';

const STORY_STEPS = [
  { id: 'intro', label: 'Perkenalan & pendidikan' },
  { id: 'focus', label: 'Fokus antarmuka' },
  { id: 'stack', label: 'Stack & keahlian inti' },
];

const bioParagraphs = [
  {
    id: 'intro',
    text: 'Saya Hizbullah Hasan Ibrahim, mahasiswa S1 Sistem Informasi di Universitas Ahmad Dahlan sekaligus alumnus jurusan Rekayasa Perangkat Lunak (RPL) SMK N 1 Bantul.',
    lead: true,
  },
  {
    id: 'focus',
    text: 'Ketertarikan saya di pengembangan web berawal dari kebiasaan menerjemahkan rancangan UI/UX di Figma menjadi aplikasi browser yang bisa langsung dipakai mulai dari ruang kerja kolaboratif, manajemen tugas multi-tampilan, hingga simulasi 3D interaktif.',
    lead: false,
  },
  {
    id: 'stack',
    text: 'Sehari-hari saya membangun sisi antarmuka memakai React, Next.js, TypeScript, Tailwind CSS, dan Three.js, sembari mendalami pengembangan back-end serta pengelolaan basis data menggunakan PHP, Laravel, Node.js, dan MySQL.',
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

const STEP_THRESHOLD = 85;
const EDGE_THRESHOLD = 120;
const STEP_COOLDOWN_MS = 340;
const EDGE_BUFFER_MS = 320;

export default function About({ onNavigate, initialEdge = 'start' }) {
  const lastStepIdx = STORY_STEPS.length - 1;
  const initialStep = initialEdge === 'end' ? lastStepIdx : 0;
  const [activeStep, setActiveStep] = useState(initialStep);

  const footerPrevRef = useRef(null);
  const footerNextRef = useRef(null);
  const onNavigateRef = useRef(onNavigate);
  const activeStepRef = useRef(initialStep);
  const wheelAccRef = useRef(0);
  const wheelResetTimerRef = useRef(null);
  const stepCooldownUntilRef = useRef(0);
  const edgeReachedAtRef = useRef(0);

  useEffect(() => {
    onNavigateRef.current = onNavigate;
  }, [onNavigate]);

  useEffect(() => {
    activeStepRef.current = activeStep;
  }, [activeStep]);

  useLayoutEffect(() => {
    const now = performance.now();
    edgeReachedAtRef.current = now;
    stepCooldownUntilRef.current = now + 260;
    wheelAccRef.current = 0;
    footerPrevRef.current?.style.setProperty('--edge-pull', '0');
    footerNextRef.current?.style.setProperty('--edge-pull', '0');
  }, [initialEdge]);

  useEffect(() => {
    const resetWheelState = () => {
      wheelAccRef.current = 0;
      footerPrevRef.current?.style.setProperty('--edge-pull', '0');
      footerNextRef.current?.style.setProperty('--edge-pull', '0');
      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current);
        wheelResetTimerRef.current = null;
      }
    };

    const handleAboutWheel = (event) => {
      if (!window.matchMedia('(min-width: 1024px)').matches) return;
      if (
        document.querySelector('dialog[open]') ||
        document.getElementById('mobile-nav') ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }
      if (document.documentElement.dataset.transitionDir) {
        event.preventDefault();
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
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;

      if ((delta > 0 && !atBottom) || (delta < 0 && !atTop)) {
        resetWheelState();
        return;
      }

      event.preventDefault();

      const now = performance.now();
      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      const step = activeStepRef.current;
      const goingNext = delta > 0;
      const canStepInside =
        !prefersReducedMotion &&
        ((goingNext && step < lastStepIdx) || (!goingNext && step > 0));

      if (canStepInside) {
        footerPrevRef.current?.style.setProperty('--edge-pull', '0');
        footerNextRef.current?.style.setProperty('--edge-pull', '0');

        if (now < stepCooldownUntilRef.current) {
          wheelAccRef.current = 0;
          return;
        }

        if (
          wheelAccRef.current !== 0 &&
          Math.sign(delta) !== Math.sign(wheelAccRef.current)
        ) {
          wheelAccRef.current = 0;
        }
        wheelAccRef.current += delta;

        if (wheelResetTimerRef.current) {
          window.clearTimeout(wheelResetTimerRef.current);
        }
        wheelResetTimerRef.current = window.setTimeout(() => {
          resetWheelState();
        }, 200);

        if (Math.abs(wheelAccRef.current) >= STEP_THRESHOLD) {
          const nextStep = goingNext ? step + 1 : step - 1;
          resetWheelState();
          activeStepRef.current = nextStep;
          stepCooldownUntilRef.current = now + STEP_COOLDOWN_MS;
          if (nextStep === 0 || nextStep === lastStepIdx) {
            edgeReachedAtRef.current = now;
          }
          setActiveStep(nextStep);
        }
        return;
      }

      if (
        !prefersReducedMotion &&
        now - edgeReachedAtRef.current < EDGE_BUFFER_MS
      ) {
        resetWheelState();
        return;
      }

      if (
        wheelAccRef.current !== 0 &&
        Math.sign(delta) !== Math.sign(wheelAccRef.current)
      ) {
        wheelAccRef.current = 0;
      }
      wheelAccRef.current += delta;

      const pullProgress = Math.min(
        1,
        Math.abs(wheelAccRef.current) / EDGE_THRESHOLD
      );
      if (goingNext) {
        footerNextRef.current?.style.setProperty(
          '--edge-pull',
          pullProgress.toFixed(3)
        );
        footerPrevRef.current?.style.setProperty('--edge-pull', '0');
      } else {
        footerPrevRef.current?.style.setProperty(
          '--edge-pull',
          pullProgress.toFixed(3)
        );
        footerNextRef.current?.style.setProperty('--edge-pull', '0');
      }

      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        resetWheelState();
      }, 220);

      if (Math.abs(wheelAccRef.current) >= EDGE_THRESHOLD) {
        resetWheelState();
        onNavigateRef.current(goingNext ? 'keahlian' : 'home');
      }
    };

    window.addEventListener('wheel', handleAboutWheel, { passive: false });
    return () => {
      resetWheelState();
      window.removeEventListener('wheel', handleAboutWheel);
    };
  }, [lastStepIdx]);

  function selectStep(index, now) {
    const clamped = Math.max(0, Math.min(lastStepIdx, index));
    activeStepRef.current = clamped;
    stepCooldownUntilRef.current = now + 220;
    if (clamped === 0 || clamped === lastStepIdx) {
      edgeReachedAtRef.current = now;
    }
    setActiveStep(clamped);
  }

  function handleStepClick(event, index) {
    if (index === activeStep) return;
    if (
      event.target instanceof Element &&
      event.target.closest('a, button')
    ) {
      return;
    }
    selectStep(index, event.timeStamp);
  }

  function getStepState(index) {
    if (index === activeStep) return 'active';
    return index < activeStep ? 'past' : 'upcoming';
  }

  return (
    <section id="tentang" className="section page-view about-view">
      <div className="container">
        <div className="section-heading">
          <h1 className="section-headline">
            <span className="sr-only">Membangun Web dengan Fokus Antarmuka</span>
            <span aria-hidden="true">
              {renderStaggerWords('Membangun Web dengan', 0)}{' '}
              <span className="headline-accent marker-highlight">
                {renderStaggerWords('Fokus Antarmuka', 3)}
              </span>
            </span>
          </h1>
        </div>

        <div
          className="spotlight-controls page-stagger"
          style={{ '--step': 0 }}
          role="group"
          aria-label="Tahap cerita profil"
        >
          <span className="spotlight-counter tabular-nums" aria-live="polite">
            <span className="sr-only">Bagian </span>
            <span key={activeStep} className="projects-position-current">
              {activeStep + 1}
            </span>
            <span className="projects-position-sep" aria-hidden="true">
              /
            </span>
            <span className="sr-only"> dari </span>
            <span>{STORY_STEPS.length}</span>
          </span>

          <div className="spotlight-dots">
            {STORY_STEPS.map((item, index) => {
              const isCurrent = index === activeStep;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`spotlight-dot ${isCurrent ? 'is-active' : ''}`}
                  aria-label={`Bagian ${index + 1}: ${item.label}`}
                  aria-pressed={isCurrent}
                  onClick={(event) => selectStep(index, event.timeStamp)}
                />
              );
            })}
          </div>
        </div>

        <div className="about-spotlight page-stagger" style={{ '--step': 1 }}>
          <article
            className="spotlight-step"
            data-state={getStepState(0)}
            onClick={(event) => handleStepClick(event, 0)}
          >
            <p className="spotlight-text spotlight-lead">
              {bioParagraphs[0].text}
            </p>

            <dl className="spotlight-edu-strip">
              {educationList.map((edu) => (
                <div key={edu.id} className="spotlight-edu-item">
                  <dt className="spotlight-edu-label">{edu.label}</dt>
                  <dd className="spotlight-edu-value">{edu.value}</dd>
                </div>
              ))}
            </dl>
          </article>

          <article
            className="spotlight-step"
            data-state={getStepState(1)}
            onClick={(event) => handleStepClick(event, 1)}
          >
            <p className="spotlight-text">{bioParagraphs[1].text}</p>
          </article>

          <article
            className="spotlight-step"
            data-state={getStepState(2)}
            onClick={(event) => handleStepClick(event, 2)}
          >
            <p className="spotlight-text">{bioParagraphs[2].text}</p>

            <ul
              className="skills-list spotlight-skills"
              aria-label="Fokus keahlian inti"
            >
              {coreSkills.map((skill) => (
                <li key={skill} className="skill-badge is-core">
                  {skill}
                </li>
              ))}
            </ul>
          </article>
        </div>

        <nav
          className="page-footer-nav page-stagger"
          style={{ '--step': 2 }}
          aria-label="Navigasi antar halaman"
        >
          <a
            ref={footerPrevRef}
            href="#home"
            className="page-nav-link page-nav-prev"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('home');
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 8H3M7 4 3 8l4 4" />
            </svg>
            <span>Beranda</span>
          </a>

          <a
            ref={footerNextRef}
            href="#keahlian"
            className="page-nav-link page-nav-next"
            onClick={(event) => {
              event.preventDefault();
              onNavigate('keahlian');
            }}
          >
            <span>Lanjut ke Keahlian</span>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </a>
        </nav>
      </div>
    </section>
  );
}
