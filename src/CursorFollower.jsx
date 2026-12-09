import { useEffect, useRef, useState } from 'react';

const HOVER_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const MOTION_PREF_QUERY = '(prefers-reduced-motion: no-preference)';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], .filter-chip, .project-card';
const LIGHT_OVERRIDE_SELECTOR = [
  '.floating-nav-wrap:not(.is-scrolled) .nav-pill-link.is-active',
].join(', ');
const THEME_DEPENDENT_LIGHT_SELECTOR =
  [
    '.sky-header .btn-secondary',
    '.closing-card .btn-secondary',
    '.floating-nav-wrap:not(.is-scrolled) .nav-cta',
    '.btn-arrow-disc',
    '.btn-menu-disc',
  ].join(', ');
const SKY_SURFACE_SELECTOR = [
  '.sky-header',
  '.closing-card',
  '.reveal-footer',
  '.floating-nav-wrap:not(.is-scrolled) .top-nav',
  '.btn-primary',
  '.btn-primary-on-sky',
  '.floating-nav-wrap.is-scrolled .nav-cta',
  '.btn-menu',
  '.icon-tile',
  '.project-thumb',
  '.hero-portrait-fallback',
].join(', ');

// Tuning intensitas efek ombak
const TRAIL_LIFE_MS = 520;
const MAX_TRAIL_POINTS = 38;
const MAX_RIPPLES = 36;
const MAX_DROPLETS = 90;
const WAKE_STEP_PX = 46;
const IDLE_AURA_MS = 650;

function getCursorEligibility() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return (
    window.matchMedia(HOVER_POINTER_QUERY).matches &&
    window.matchMedia(MOTION_PREF_QUERY).matches
  );
}

function isFinePointer(event) {
  return event.pointerType === 'mouse' || event.pointerType === 'pen';
}

function inspectSurface(target, theme) {
  const el = target instanceof Element ? target : null;
  const isLightOverride =
    Boolean(el?.closest(LIGHT_OVERRIDE_SELECTOR)) ||
    (theme === 'light' &&
      Boolean(el?.closest(THEME_DEPENDENT_LIGHT_SELECTOR)));
  const isSkySurface = Boolean(el?.closest(SKY_SURFACE_SELECTOR));
  const interactiveEl = el?.closest(INTERACTIVE_SELECTOR);
  const isInteractive = Boolean(interactiveEl && !interactiveEl.matches(':disabled'));

  return {
    isSky: isSkySurface && !isLightOverride,
    isInteractive,
  };
}

function readWavePalette() {
  const styles = window.getComputedStyle(document.documentElement);
  const readToken = (name, fallback) =>
    styles.getPropertyValue(name).trim() || fallback;

  return {
    primary: readToken('--wave-primary-rgb', '18, 87, 227'),
    accent: readToken('--wave-accent-rgb', '14, 165, 233'),
    foam: readToken('--wave-foam-rgb', '56, 189, 248'),
    skyPrimary: readToken('--wave-sky-primary-rgb', '255, 255, 255'),
    skyAccent: readToken('--wave-sky-accent-rgb', '186, 230, 253'),
    skyFoam: readToken('--wave-sky-foam-rgb', '224, 242, 254'),
  };
}

function getPalette(isSky, wavePalette) {
  if (isSky) {
    return {
      primary: wavePalette.skyPrimary,
      accent: wavePalette.skyAccent,
      foam: wavePalette.skyFoam,
    };
  }
  return {
    primary: wavePalette.primary,
    accent: wavePalette.accent,
    foam: wavePalette.foam,
  };
}

function easeOutCubic(t) {
  return 1 - (1 - t) ** 3;
}

function isOverlayBlocking() {
  return (
    Boolean(document.querySelector('dialog[open]')) ||
    document.documentElement.hasAttribute('data-transition-dir') ||
    document.documentElement.hasAttribute('data-vt-scope')
  );
}

function drawSmoothCurve(ctx, points) {
  if (points.length < 2) return;
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i += 1) {
    const midX = (points[i].x + points[i + 1].x) * 0.5;
    const midY = (points[i].y + points[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
  }
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
}

export default function CursorFollower({ activePage, theme = 'light' }) {
  const [enabled, setEnabled] = useState(getCursorEligibility);
  const canvasRef = useRef(null);
  const clearWaveRef = useRef(null);
  const wavePaletteRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const hoverQuery = window.matchMedia(HOVER_POINTER_QUERY);
    const motionQuery = window.matchMedia(MOTION_PREF_QUERY);

    const handleCapabilityChange = () => {
      setEnabled(hoverQuery.matches && motionQuery.matches);
    };

    hoverQuery.addEventListener('change', handleCapabilityChange);
    motionQuery.addEventListener('change', handleCapabilityChange);
    return () => {
      hoverQuery.removeEventListener('change', handleCapabilityChange);
      motionQuery.removeEventListener('change', handleCapabilityChange);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    wavePaletteRef.current = readWavePalette();
    const getActiveWavePalette = () => wavePaletteRef.current || readWavePalette();
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let trail = [];
    let ripples = [];
    let droplets = [];
    let lastWakeX = null;
    let lastWakeY = null;
    let lastMoveX = null;
    let lastMoveY = null;
    let lastMoveAt = 0;

    // State aura ombak di ujung kursor
    let pointerX = 0;
    let pointerY = 0;
    let auraX = 0;
    let auraY = 0;
    let auraRadius = 16;
    let auraAlpha = 0;
    let pointerIsSky = false;
    let pointerIsInteractive = false;
    let hasPointer = false;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();

    const hasActiveState = () =>
      Boolean(
        rafId ||
          trail.length > 0 ||
          ripples.length > 0 ||
          droplets.length > 0 ||
          hasPointer ||
          auraAlpha > 0 ||
          lastMoveX !== null ||
          lastWakeX !== null
      );

    const clearAll = () => {
      trail = [];
      ripples = [];
      droplets = [];
      lastWakeX = null;
      lastWakeY = null;
      lastMoveX = null;
      lastMoveY = null;
      hasPointer = false;
      auraAlpha = 0;
      ctx.clearRect(0, 0, width, height);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    clearWaveRef.current = clearAll;

    const spawnRipple = ({
      x,
      y,
      isSky,
      startR,
      endR,
      duration,
      alpha,
      lineWidth,
      delay = 0,
      fillAlpha = 0,
      wobble = 3.5,
      lobes = 6,
      tone = 'primary',
    }) => {
      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift();
      }
      ripples.push({
        x,
        y,
        isSky,
        startR,
        endR,
        duration,
        alpha,
        lineWidth,
        fillAlpha,
        wobble,
        lobes,
        tone,
        phase: Math.random() * Math.PI * 2,
        bornAt: performance.now() + delay,
      });
    };

    const spawnDroplet = ({
      x,
      y,
      vx,
      vy,
      isSky,
      size,
      duration,
      gravity = 0.08,
      tone = 'accent',
    }) => {
      if (droplets.length >= MAX_DROPLETS) {
        droplets.shift();
      }
      droplets.push({
        x,
        y,
        vx,
        vy,
        isSky,
        size,
        duration,
        gravity,
        tone,
        bornAt: performance.now(),
      });
    };

    const drawLiquidWake = (now) => {
      if (trail.length < 4) return;

      const count = trail.length;
      const upper = [];
      const lower = [];
      const strands = [
        { phase: 0, ampScale: 1.0, width: 2.6, alpha: 0.72, tone: 'primary', freq: 10 },
        { phase: Math.PI * 0.7, ampScale: 1.25, width: 1.9, alpha: 0.58, tone: 'accent', freq: 13 },
        { phase: Math.PI * 1.45, ampScale: 0.75, width: 1.25, alpha: 0.48, tone: 'foam', freq: 16 },
      ];

      const computed = new Array(count);

      for (let i = 0; i < count; i += 1) {
        const pt = trail[i];
        const prev = trail[Math.max(0, i - 1)];
        const next = trail[Math.min(count - 1, i + 1)];
        const tx = next.x - prev.x;
        const ty = next.y - prev.y;
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len;
        const ny = tx / len;

        const progress = (count - 1 - i) / (count - 1);
        const ageRatio = Math.min(1, (now - pt.time) / TRAIL_LIFE_MS);
        const life = Math.max(0, 1 - ageRatio) * (1 - progress * 0.78);
        const envelope = Math.sin(progress * Math.PI);
        const speedBoost = Math.min(2.2, 0.75 + pt.speed * 0.045);
        const amp = (7.5 + (pt.isInteractive ? 4 : 0)) * speedBoost * envelope;

        computed[i] = { pt, nx, ny, progress, life, amp };

        const bodySpread = amp * 0.88 + 2.2 * envelope;
        const wobble = Math.sin(progress * 9 - now * 0.016) * amp * 0.35;
        upper.push({
          x: pt.x + nx * (bodySpread + wobble),
          y: pt.y + ny * (bodySpread + wobble),
        });
        lower.push({
          x: pt.x - nx * (bodySpread - wobble),
          y: pt.y - ny * (bodySpread - wobble),
        });
      }

      // 1. Badan ombak cair (translucent filled ribbon)
      const head = trail[count - 1];
      const tail = trail[0];
      const headPalette = getPalette(head.isSky, getActiveWavePalette());
      const fillGrad = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
      const fillPeak = head.isSky ? 0.24 : 0.17;
      fillGrad.addColorStop(0, `rgba(${headPalette.accent}, ${fillPeak})`);
      fillGrad.addColorStop(0.55, `rgba(${headPalette.primary}, ${(fillPeak * 0.65).toFixed(3)})`);
      fillGrad.addColorStop(1, `rgba(${headPalette.primary}, 0)`);

      ctx.beginPath();
      drawSmoothCurve(ctx, upper);
      for (let i = lower.length - 1; i >= 0; i -= 1) {
        ctx.lineTo(lower[i].x, lower[i].y);
      }
      ctx.closePath();
      ctx.fillStyle = fillGrad;
      ctx.fill();

      // 2. Tiga untai garis gelombang sinusoidal yang saling melilit
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let s = 0; s < strands.length; s += 1) {
        const strand = strands[s];
        const pts = new Array(count);

        for (let i = 0; i < count; i += 1) {
          const { pt, nx, ny, progress, life, amp } = computed[i];
          const wave =
            Math.sin(progress * strand.freq - now * 0.018 + strand.phase) *
            amp *
            strand.ampScale;
          pts[i] = {
            x: pt.x + nx * wave,
            y: pt.y + ny * wave,
            life,
            isSky: pt.isSky,
            isInteractive: pt.isInteractive,
          };
        }

        for (let i = 1; i < count; i += 1) {
          const a = pts[i - 1];
          const b = pts[i];
          const strength = Math.min(a.life, b.life);
          if (strength <= 0.015) continue;

          const palette = getPalette(b.isSky, getActiveWavePalette());
          const rgb = palette[strand.tone];
          const boost = b.isInteractive ? 1.25 : 1;

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${rgb}, ${Math.min(1, strength * strand.alpha * boost).toFixed(3)})`;
          ctx.lineWidth = (0.9 + strength * strand.width) * (b.isInteractive ? 1.15 : 1);
          ctx.stroke();
        }
      }
    };

    const drawWobblyRipple = (r, t, now) => {
      const eased = easeOutCubic(t);
      const baseRadius = r.startR + (r.endR - r.startR) * eased;
      const alpha = r.alpha * (1 - t) * (1 - t * 0.25);
      const palette = getPalette(r.isSky, getActiveWavePalette());
      const rgb = palette[r.tone] || palette.primary;
      const wobbleAmp = r.wobble * (1 - t * 0.75);
      const steps = 44;

      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const angle = (i / steps) * Math.PI * 2;
        const offset =
          Math.sin(angle * r.lobes + r.phase - now * 0.01) * wobbleAmp;
        const rad = Math.max(1, baseRadius + offset);
        const px = r.x + Math.cos(angle) * rad;
        const py = r.y + Math.sin(angle) * rad;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();

      if (r.fillAlpha > 0) {
        ctx.fillStyle = `rgba(${rgb}, ${(r.fillAlpha * (1 - t)).toFixed(3)})`;
        ctx.fill();
      }

      ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(0.85, r.lineWidth * (1 - t * 0.55));
      ctx.stroke();
    };

    const drawWaveAura = (now) => {
      const isRecentlyActive =
        hasPointer && (now - lastMoveAt < IDLE_AURA_MS || pointerIsInteractive);
      const targetAlpha = isRecentlyActive
        ? pointerIsInteractive
          ? 0.9
          : 0.6
        : 0;
      const targetRadius = pointerIsInteractive ? 26 : 16;

      auraAlpha += (targetAlpha - auraAlpha) * 0.14;
      auraRadius += (targetRadius - auraRadius) * 0.16;
      auraX += (pointerX - auraX) * 0.24;
      auraY += (pointerY - auraY) * 0.24;

      if (auraAlpha < 0.015) {
        auraAlpha = 0;
        return;
      }

      const palette = getPalette(pointerIsSky, getActiveWavePalette());
      const steps = 40;
      const wobbleAmp = pointerIsInteractive ? 3.2 : 1.8;

      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const angle = (i / steps) * Math.PI * 2;
        const wave =
          Math.sin(angle * 5 - now * 0.008) * wobbleAmp +
          Math.cos(angle * 3 + now * 0.006) * (wobbleAmp * 0.5);
        const rad = auraRadius + wave;
        const px = auraX + Math.cos(angle) * rad;
        const py = auraY + Math.sin(angle) * rad;
        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();

      ctx.fillStyle = `rgba(${palette.accent}, ${(auraAlpha * (pointerIsInteractive ? 0.18 : 0.08)).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(${palette.primary}, ${(auraAlpha * 0.85).toFixed(3)})`;
      ctx.lineWidth = pointerIsInteractive ? 2.1 : 1.5;
      ctx.stroke();
    };

    const tick = () => {
      if (isOverlayBlocking()) {
        if (hasActiveState()) {
          clearAll();
        }
        return;
      }
      const now = performance.now();
      ctx.clearRect(0, 0, width, height);
      trail = trail.filter((pt) => now - pt.time < TRAIL_LIFE_MS);

      // 1. Ekor ombak cair berlapis
      drawLiquidWake(now);

      // 2. Riak gelombang konsentris
      const nextRipples = [];
      for (let i = 0; i < ripples.length; i += 1) {
        const r = ripples[i];
        const elapsed = now - r.bornAt;
        if (elapsed < 0) {
          nextRipples.push(r);
          continue;
        }
        if (elapsed >= r.duration) continue;

        drawWobblyRipple(r, elapsed / r.duration, now);
        nextRipples.push(r);
      }
      ripples = nextRipples;

      // 3. Percikan tetesan air
      const nextDroplets = [];
      for (let i = 0; i < droplets.length; i += 1) {
        const d = droplets[i];
        const elapsed = now - d.bornAt;
        if (elapsed >= d.duration) continue;

        const t = elapsed / d.duration;
        d.x += d.vx;
        d.y += d.vy;
        d.vx *= 0.94;
        d.vy = d.vy * 0.94 + d.gravity;

        const palette = getPalette(d.isSky, getActiveWavePalette());
        const rgb = palette[d.tone] || palette.accent;
        const alpha = (1 - t) * (d.isSky ? 0.92 : 0.82);
        const radius = Math.max(0.8, d.size * (1 - t * 0.55));
        const speed = Math.hypot(d.vx, d.vy);

        ctx.save();
        ctx.translate(d.x, d.y);
        if (speed > 0.6) {
          ctx.rotate(Math.atan2(d.vy, d.vx));
          ctx.scale(Math.min(2.2, 1 + speed * 0.14), 0.78);
        }
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.fill();
        ctx.restore();

        nextDroplets.push(d);
      }
      droplets = nextDroplets;

      // 4. Aura ombak cair di ujung kursor
      drawWaveAura(now);

      const isIdle =
        trail.length === 0 &&
        ripples.length === 0 &&
        droplets.length === 0 &&
        auraAlpha === 0;

      if (isIdle) {
        rafId = 0;
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const ensureAnimating = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event) => {
      if (isOverlayBlocking()) {
        if (hasActiveState()) {
          clearAll();
        }
        return;
      }
      if (!isFinePointer(event)) return;

      const x = event.clientX;
      const y = event.clientY;
      const now = performance.now();
      const { isSky, isInteractive } = inspectSurface(
        event.target,
        themeRef.current
      );

      const dx = lastMoveX === null ? 0 : x - lastMoveX;
      const dy = lastMoveY === null ? 0 : y - lastMoveY;
      const speed = Math.hypot(dx, dy);

      lastMoveX = x;
      lastMoveY = y;
      lastMoveAt = now;
      pointerX = x;
      pointerY = y;
      pointerIsSky = isSky;
      pointerIsInteractive = isInteractive;

      if (!hasPointer) {
        hasPointer = true;
        auraX = x;
        auraY = y;
      }

      const lastPt = trail[trail.length - 1];
      if (!lastPt || Math.hypot(x - lastPt.x, y - lastPt.y) >= 2.5) {
        trail.push({ x, y, speed, time: now, isSky, isInteractive });
        if (trail.length > MAX_TRAIL_POINTS) {
          trail.shift();
        }
      }

      // Percikan hanya muncul saat gerak terasa di elemen interaktif atau swipe sangat cepat
      if ((isInteractive && speed > 6) || speed > 28) {
        const angle = Math.atan2(dy, dx);
        const burstCount = speed > 28 ? 3 : speed > 16 ? 2 : 1;
        for (let i = 0; i < burstCount; i += 1) {
          const side = Math.random() < 0.5 ? -1 : 1;
          const spread = angle + side * (Math.PI * 0.45 + Math.random() * 0.55);
          const vel = 1.2 + Math.min(4.2, speed * 0.12) * (0.6 + Math.random() * 0.7);
          spawnDroplet({
            x: x + (Math.random() - 0.5) * 6,
            y: y + (Math.random() - 0.5) * 6,
            vx: Math.cos(spread) * vel,
            vy: Math.sin(spread) * vel,
            isSky,
            size: 2.2 + Math.random() * 2.6,
            duration: 360 + Math.random() * 260,
            gravity: 0.06,
            tone: i % 2 === 0 ? 'accent' : 'foam',
          });
        }
      }

      // Riak jejak ombak berkala saat menggeser kursor
      if (lastWakeX === null || lastWakeY === null) {
        lastWakeX = x;
        lastWakeY = y;
      } else if (Math.hypot(x - lastWakeX, y - lastWakeY) >= WAKE_STEP_PX) {
        lastWakeX = x;
        lastWakeY = y;
        const speedScale = Math.min(1.6, 0.9 + speed * 0.025);
        spawnRipple({
          x,
          y,
          isSky,
          startR: isInteractive ? 8 : 5,
          endR: (isInteractive ? 52 : 38) * speedScale,
          duration: isInteractive ? 620 : 520,
          alpha: isInteractive ? (isSky ? 0.68 : 0.5) : isSky ? 0.56 : 0.4,
          lineWidth: isInteractive ? 2.2 : 1.7,
          fillAlpha: isInteractive ? (isSky ? 0.12 : 0.08) : 0.03,
          wobble: isInteractive ? 4.5 : 3.2,
          lobes: 5,
          tone: isInteractive ? 'accent' : 'primary',
        });
      }

      ensureAnimating();
    };

    const handlePointerDown = (event) => {
      if (isOverlayBlocking()) {
        if (hasActiveState()) {
          clearAll();
        }
        return;
      }
      if (!isFinePointer(event)) return;

      const x = event.clientX;
      const y = event.clientY;
      const { isSky } = inspectSurface(event.target, themeRef.current);

      // Triple ombak konsentris saat klik
      spawnRipple({
        x,
        y,
        isSky,
        startR: 8,
        endR: 112,
        duration: 760,
        alpha: isSky ? 0.92 : 0.78,
        lineWidth: 2.8,
        fillAlpha: isSky ? 0.18 : 0.12,
        wobble: 5.5,
        lobes: 7,
        tone: 'primary',
      });

      spawnRipple({
        x,
        y,
        isSky,
        startR: 5,
        endR: 82,
        duration: 680,
        alpha: isSky ? 0.76 : 0.64,
        lineWidth: 2.1,
        delay: 75,
        wobble: 4.2,
        lobes: 6,
        tone: 'accent',
      });

      spawnRipple({
        x,
        y,
        isSky,
        startR: 3,
        endR: 54,
        duration: 560,
        alpha: isSky ? 0.58 : 0.5,
        lineWidth: 1.5,
        delay: 155,
        wobble: 3,
        lobes: 5,
        tone: 'foam',
      });

      // Semburan 16 percikan air radial
      const splashCount = 16;
      for (let i = 0; i < splashCount; i += 1) {
        const angle = (i / splashCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const vel = 2.6 + Math.random() * 4.8;
        spawnDroplet({
          x,
          y,
          vx: Math.cos(angle) * vel,
          vy: Math.sin(angle) * vel - 0.8,
          isSky,
          size: 2.4 + Math.random() * 3.2,
          duration: 460 + Math.random() * 280,
          gravity: 0.12,
          tone: i % 3 === 0 ? 'primary' : i % 3 === 1 ? 'accent' : 'foam',
        });
      }

      ensureAnimating();
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('blur', clearAll);
    document.documentElement.addEventListener('mouseleave', clearAll);

    return () => {
      clearWaveRef.current = null;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', clearAll);
      document.documentElement.removeEventListener('mouseleave', clearAll);
    };
  }, [enabled]);

  useEffect(() => {
    clearWaveRef.current?.();
  }, [activePage]);

  useEffect(() => {
    if (!enabled) return;
    themeRef.current = theme;
    wavePaletteRef.current = readWavePalette();
  }, [enabled, theme]);

  if (!enabled) return null;

  return <canvas ref={canvasRef} className="cursor-wave-canvas" aria-hidden="true" />;
}