import { Fragment, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { renderStaggerWords } from './motionUtils';
import { coreSkills } from './profileData';

const STORY_STEP_COUNT = 3;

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

const MAX_PROGRESS = 2.75;
const SCROLL_PER_STAGE = 460;
const EDGE_THRESHOLD = 120;
const EDGE_BUFFER_MS = 280;

function isStoryStageEligible() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return (
    window.matchMedia('(min-width: 1024px)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function clamp01(val) {
  return Math.min(1, Math.max(0, val));
}

function renderStoryWords(stepKey, text) {
  return text.split(' ').map((word, idx) => (
    <Fragment key={`${stepKey}-${idx}-${word}`}>
      {idx > 0 && ' '}
      <span className="story-word">{word}</span>
    </Fragment>
  ));
}

function clearStoryStageStyles(steps, wordsByStep, extras) {
  steps.forEach((stepEl) => {
    if (!stepEl) return;
    stepEl.style.removeProperty('opacity');
    stepEl.style.removeProperty('transform');
    stepEl.style.removeProperty('pointer-events');
    stepEl.style.removeProperty('visibility');
  });
  wordsByStep.forEach((wordList) => {
    wordList?.forEach((wordEl) => {
      wordEl?.style.removeProperty('opacity');
    });
  });
  extras.forEach((extraEl) => {
    if (!extraEl) return;
    extraEl.style.removeProperty('opacity');
    extraEl.style.removeProperty('transform');
  });
}

function applyStoryProgressToStage(rawProgress, steps, wordsByStep, extras) {
  const p = Math.min(MAX_PROGRESS, Math.max(0, rawProgress));

  for (let i = 0; i < STORY_STEP_COUNT; i += 1) {
    const stepEl = steps[i];
    let opacity;
    let y;
    let highlight;

    if (i === 0) {
      if (p <= 0.75) {
        opacity = 1;
        y = 0;
      } else if (p < 1.0) {
        const t = (p - 0.75) / 0.25;
        opacity = 1 - t;
        y = -36 * t;
      } else {
        opacity = 0;
        y = -36;
      }
      highlight = Math.min(1, 0.1 + clamp01(p / 0.75) * 0.9);
    } else if (i === 1) {
      if (p <= 0.75) {
        opacity = 0;
        y = 36;
      } else if (p < 1.0) {
        const t = (p - 0.75) / 0.25;
        opacity = t;
        y = 36 * (1 - t);
      } else if (p <= 1.75) {
        opacity = 1;
        y = 0;
      } else if (p < 2.0) {
        const t = (p - 1.75) / 0.25;
        opacity = 1 - t;
        y = -36 * t;
      } else {
        opacity = 0;
        y = -36;
      }
      highlight =
        p < 0.75 ? 0 : Math.min(1, 0.1 + clamp01((p - 1.0) / 0.75) * 0.9);
    } else {
      if (p <= 1.75) {
        opacity = 0;
        y = 36;
      } else if (p < 2.0) {
        const t = (p - 1.75) / 0.25;
        opacity = t;
        y = 36 * (1 - t);
      } else {
        opacity = 1;
        y = 0;
      }
      highlight =
        p < 1.75 ? 0 : Math.min(1, 0.1 + clamp01((p - 2.0) / 0.75) * 0.9);
    }

    if (stepEl) {
      stepEl.style.opacity = opacity.toFixed(3);
      stepEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      stepEl.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
      stepEl.style.visibility = opacity < 0.02 ? 'hidden' : 'visible';
    }

    const words = wordsByStep[i] || [];
    const count = words.length;
    const windowSpan = 3;
    const head = highlight * (count + windowSpan - 1);
    for (let j = 0; j < count; j += 1) {
      const wordEl = words[j];
      if (!wordEl) continue;
      const ratio = clamp01((head - j) / windowSpan);
      wordEl.style.opacity = (0.2 + ratio * 0.8).toFixed(3);
    }

    const extraEl = extras[i];
    if (extraEl) {
      const extraT = clamp01((highlight - 0.45) / 0.4);
      extraEl.style.opacity = extraT.toFixed(3);
      extraEl.style.transform = `translate3d(0, ${((1 - extraT) * 12).toFixed(2)}px, 0)`;
    }
  }

  return p < 0.875 ? 0 : p < 1.875 ? 1 : STORY_STEP_COUNT - 1;
}

export default function About({ onNavigate, initialEdge = 'start' }) {
  const lastStepIdx = STORY_STEP_COUNT - 1;
  const initialProgress = initialEdge === 'end' ? MAX_PROGRESS : 0;

  const stageRef = useRef(null);
  const progressRef = useRef(null);
  const hintRef = useRef(null);
  const footerPrevRef = useRef(null);
  const footerNextRef = useRef(null);
  const onNavigateRef = useRef(onNavigate);

  const stepElsRef = useRef([]);
  const wordElsRef = useRef([[], [], []]);
  const extraElsRef = useRef([]);

  const activeStepRef = useRef(initialEdge === 'end' ? lastStepIdx : 0);
  const targetProgressRef = useRef(initialProgress);
  const currentProgressRef = useRef(initialProgress);
  const lerpRafRef = useRef(0);
  const edgeAccRef = useRef(0);
  const edgeReachedAtRef = useRef(0);
  const edgeResetTimerRef = useRef(null);

  useEffect(() => {
    onNavigateRef.current = onNavigate;
  }, [onNavigate]);

  const clearInlineStoryStyles = useCallback(() => {
    clearStoryStageStyles(
      stepElsRef.current,
      wordElsRef.current,
      extraElsRef.current
    );
  }, []);

  const applyProgress = useCallback((rawProgress) => {
    activeStepRef.current = applyStoryProgressToStage(
      rawProgress,
      stepElsRef.current,
      wordElsRef.current,
      extraElsRef.current
    );
    const progress = Math.min(MAX_PROGRESS, Math.max(0, rawProgress));
    progressRef.current?.style.setProperty(
      'transform',
      `scaleX(${(progress / MAX_PROGRESS).toFixed(3)})`
    );
    if (hintRef.current) {
      hintRef.current.style.opacity = progress > 0.05 ? '0' : '1';
    }
  }, []);

  const stopLerp = useCallback(() => {
    if (lerpRafRef.current) {
      window.cancelAnimationFrame(lerpRafRef.current);
      lerpRafRef.current = 0;
    }
  }, []);

  const startLerp = useCallback(() => {
    if (lerpRafRef.current) return;

    const tick = () => {
      const target = targetProgressRef.current;
      const current = currentProgressRef.current;
      const diff = target - current;

      if (Math.abs(diff) < 0.001) {
        currentProgressRef.current = target;
        lerpRafRef.current = 0;
        applyProgress(target);
        if (target <= 0.001 || target >= MAX_PROGRESS - 0.001) {
          edgeReachedAtRef.current = performance.now();
        }
        return;
      }

      const next = current + diff * 0.14;
      currentProgressRef.current = next;
      applyProgress(next);
      lerpRafRef.current = window.requestAnimationFrame(tick);
    };

    lerpRafRef.current = window.requestAnimationFrame(tick);
  }, [applyProgress]);

  useLayoutEffect(() => {
    const stageEl = stageRef.current;
    if (stageEl) {
      const steps = Array.from(stageEl.querySelectorAll('.spotlight-step'));
      stepElsRef.current = steps;
      wordElsRef.current = steps.map((stepEl) =>
        Array.from(stepEl.querySelectorAll('.story-word'))
      );
      extraElsRef.current = steps.map((stepEl) =>
        stepEl.querySelector('.story-extra')
      );
    }

    const startP = initialEdge === 'end' ? MAX_PROGRESS : 0;
    const startStep = initialEdge === 'end' ? lastStepIdx : 0;

    stopLerp();
    targetProgressRef.current = startP;
    currentProgressRef.current = startP;
    activeStepRef.current = startStep;
    edgeReachedAtRef.current = performance.now();
    edgeAccRef.current = 0;
    footerPrevRef.current?.style.setProperty('--edge-pull', '0');
    footerNextRef.current?.style.setProperty('--edge-pull', '0');

    if (isStoryStageEligible()) {
      applyProgress(startP);
    } else {
      clearInlineStoryStyles();
    }
  }, [initialEdge, lastStepIdx, applyProgress, clearInlineStoryStyles, stopLerp]);

  useEffect(() => {
    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const resetEdgeState = () => {
      edgeAccRef.current = 0;
      footerPrevRef.current?.style.setProperty('--edge-pull', '0');
      footerNextRef.current?.style.setProperty('--edge-pull', '0');
      if (edgeResetTimerRef.current) {
        window.clearTimeout(edgeResetTimerRef.current);
        edgeResetTimerRef.current = null;
      }
    };

    const handleEnvironmentChange = () => {
      resetEdgeState();
      if (desktopQuery.matches && !motionQuery.matches) {
        applyProgress(currentProgressRef.current);
      } else {
        stopLerp();
        clearInlineStoryStyles();
      }
    };

    const handleAboutWheel = (event) => {
      if (!desktopQuery.matches || motionQuery.matches) return;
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
        resetEdgeState();
        return;
      }

      event.preventDefault();

      const now = performance.now();
      const goingNext = delta > 0;
      const targetP = targetProgressRef.current;
      const currentP = currentProgressRef.current;
      const canAdvanceStory =
        (goingNext && targetP < MAX_PROGRESS - 0.001) ||
        (!goingNext && targetP > 0.001);

      if (canAdvanceStory) {
        resetEdgeState();
        const nextTarget = Math.min(
          MAX_PROGRESS,
          Math.max(0, targetP + delta / SCROLL_PER_STAGE)
        );
        if (nextTarget <= 0.001 || nextTarget >= MAX_PROGRESS - 0.001) {
          edgeReachedAtRef.current = now;
        }
        targetProgressRef.current = nextTarget;
        startLerp();
        return;
      }

      const settledAtEdge = Math.abs(currentP - targetP) < 0.03;
      if (!settledAtEdge || now - edgeReachedAtRef.current < EDGE_BUFFER_MS) {
        edgeAccRef.current = 0;
        footerPrevRef.current?.style.setProperty('--edge-pull', '0');
        footerNextRef.current?.style.setProperty('--edge-pull', '0');
        return;
      }

      if (
        edgeAccRef.current !== 0 &&
        Math.sign(delta) !== Math.sign(edgeAccRef.current)
      ) {
        edgeAccRef.current = 0;
      }
      edgeAccRef.current += delta;

      const pullProgress = Math.min(
        1,
        Math.abs(edgeAccRef.current) / EDGE_THRESHOLD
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

      if (edgeResetTimerRef.current) {
        window.clearTimeout(edgeResetTimerRef.current);
      }
      edgeResetTimerRef.current = window.setTimeout(() => {
        resetEdgeState();
      }, 220);

      if (Math.abs(edgeAccRef.current) >= EDGE_THRESHOLD) {
        resetEdgeState();
        onNavigateRef.current(goingNext ? 'keahlian' : 'home');
      }
    };

    desktopQuery.addEventListener('change', handleEnvironmentChange);
    motionQuery.addEventListener('change', handleEnvironmentChange);
    window.addEventListener('wheel', handleAboutWheel, { passive: false });

    return () => {
      stopLerp();
      resetEdgeState();
      desktopQuery.removeEventListener('change', handleEnvironmentChange);
      motionQuery.removeEventListener('change', handleEnvironmentChange);
      window.removeEventListener('wheel', handleAboutWheel);
    };
  }, [applyProgress, clearInlineStoryStyles, startLerp, stopLerp]);

  const selectStep = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(lastStepIdx, index));
      if (!isStoryStageEligible()) return;

      targetProgressRef.current = Math.min(MAX_PROGRESS, clamped + 0.75);
      if (clamped === 0 || clamped === lastStepIdx) {
        edgeReachedAtRef.current = performance.now();
      }
      startLerp();
    },
    [lastStepIdx, startLerp]
  );

  function handleStageKeyDown(event) {
    if (!isStoryStageEligible()) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      selectStep(Math.min(lastStepIdx, activeStepRef.current + 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      selectStep(Math.max(0, activeStepRef.current - 1));
    }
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
          ref={stageRef}
          className="about-spotlight page-stagger"
          style={{ '--step': 0 }}
          tabIndex={0}
          role="region"
          aria-label="Cerita profil interaktif. Gunakan gulir atau panah atas dan bawah untuk berpindah babak."
          onKeyDown={handleStageKeyDown}
        >
          <article className="spotlight-step">
            <p className="spotlight-text spotlight-lead">
              {renderStoryWords('intro', bioParagraphs[0].text)}
            </p>

            <dl className="spotlight-edu-strip story-extra">
              {educationList.map((edu) => (
                <div key={edu.id} className="spotlight-edu-item">
                  <dt className="spotlight-edu-label">{edu.label}</dt>
                  <dd className="spotlight-edu-value">{edu.value}</dd>
                </div>
              ))}
            </dl>
          </article>

          <article className="spotlight-step">
            <p className="spotlight-text">
              {renderStoryWords('focus', bioParagraphs[1].text)}
            </p>
          </article>

          <article className="spotlight-step">
            <p className="spotlight-text">
              {renderStoryWords('stack', bioParagraphs[2].text)}
            </p>

            <ul
              className="skills-list spotlight-skills story-extra"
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

        <div className="spotlight-progress" aria-hidden="true">
          <div ref={progressRef} className="spotlight-progress-fill" />
        </div>
        {initialEdge !== 'end' && (
          <p ref={hintRef} className="spotlight-hint" aria-hidden="true">
            Gulir atau gunakan tombol panah untuk lanjut
          </p>
        )}

        <nav
          className="page-footer-nav page-stagger"
          style={{ '--step': 1 }}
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