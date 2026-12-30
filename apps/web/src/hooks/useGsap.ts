import { useLayoutEffect, type DependencyList, type RefObject } from 'react';
import { gsap } from '../lib/motion.ts';

/**
 * Scoped GSAP setup: everything created inside `fn` (tweens, ScrollTriggers, matchMedia)
 * is reverted when the component unmounts or deps change, so route changes leave nothing behind.
 */
export function useGsap(scope: RefObject<HTMLElement | null>, fn: (ctx: gsap.Context) => void | (() => void), deps: DependencyList = []) {
  useLayoutEffect(() => {
    if (!scope.current) return;
    const ctx = gsap.context((self) => fn(self), scope.current);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
