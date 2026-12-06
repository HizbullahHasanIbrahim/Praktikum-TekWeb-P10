import { Fragment } from 'react';
import { flushSync } from 'react-dom';

let vtScopeToken = 0;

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

  if (prefersReduced || typeof document.startViewTransition !== 'function') {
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
