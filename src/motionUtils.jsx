import { Fragment, useEffect } from 'react';
import { flushSync } from 'react-dom';

let vtScopeToken = 0;

const DEPTH_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const DEPTH_MOTION_QUERY = '(prefers-reduced-motion: no-preference)';

export function renderStaggerWords(text, startIndex = 0) {
  return text.split(' ').map((word, idx) => (
    <Fragment key={`${word}-${startIndex + idx}`}>
      {idx > 0 && ' '}
      <span className="word-clip">
        <span className="word-reveal" style={{ '--word-index': startIndex + idx }}>
          {word}
        </span>
      </span>
    </Fragment>
  ));
}

export function runScopedViewTransition(scope, updateFn, afterUpdate) {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const transitionAlreadyActive =
    document.documentElement.hasAttribute('data-transition-dir') ||
    document.documentElement.hasAttribute('data-vt-scope');

  if (
    prefersReduced ||
    typeof document.startViewTransition !== 'function' ||
    transitionAlreadyActive
  ) {
    flushSync(updateFn);
    afterUpdate?.();
    return;
  }

  const token = vtScopeToken + 1;
  vtScopeToken = token;
  document.documentElement.dataset.vtScope = scope;

  const transition = document.startViewTransition(() => {
    flushSync(updateFn);
    afterUpdate?.();
  });

  transition.finished
    .catch(() => {})
    .finally(() => {
      if (vtScopeToken === token) {
        delete document.documentElement.dataset.vtScope;
      }
    });
}

export function usePointerDepth(targetRef, active = true) {
  useEffect(() => {
    if (!active) return undefined;
    const el = targetRef.current;
    if (
      !el ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return undefined;
    }

    const pointerQuery = window.matchMedia(DEPTH_POINTER_QUERY);
    const motionQuery = window.matchMedia(DEPTH_MOTION_QUERY);

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    const isEligible = () => pointerQuery.matches && motionQuery.matches;

    const applyVars = () => {
      el.style.setProperty('--depth-x', currentX.toFixed(4));
      el.style.setProperty('--depth-y', currentY.toFixed(4));
    };

    const clearVars = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      targetX = 0;
      targetY = 0;
      currentX = 0;
      currentY = 0;
      el.style.removeProperty('--depth-x');
      el.style.removeProperty('--depth-y');
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) < 0.002 && Math.abs(dy) < 0.002) {
        currentX = targetX;
        currentY = targetY;
        applyVars();
        rafId = 0;
        return;
      }

      currentX += dx * 0.1;
      currentY += dy * 0.1;
      applyVars();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event) => {
      if (!isEligible()) return;
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;

      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
      startLoop();
    };

    const handleReset = () => {
      if (!isEligible()) {
        clearVars();
        return;
      }
      if (currentX === 0 && currentY === 0 && targetX === 0 && targetY === 0 && !rafId) {
        return;
      }
      targetX = 0;
      targetY = 0;
      startLoop();
    };

    const handlePrefChange = () => {
      if (!isEligible()) {
        clearVars();
      }
    };

    el.addEventListener('pointermove', handlePointerMove, { passive: true });
    el.addEventListener('pointerleave', handleReset);
    window.addEventListener('blur', handleReset);
    pointerQuery.addEventListener('change', handlePrefChange);
    motionQuery.addEventListener('change', handlePrefChange);

    return () => {
      clearVars();
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerleave', handleReset);
      window.removeEventListener('blur', handleReset);
      pointerQuery.removeEventListener('change', handlePrefChange);
      motionQuery.removeEventListener('change', handlePrefChange);
    };
  }, [targetRef, active]);
}