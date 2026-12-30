import type { RefObject } from 'react';
import { useGsap } from './useGsap.ts';
import { gsap, MOTION_OK } from '../lib/motion.ts';

/** Elements already animated by an outer scope (a page wrapping a section that also calls useSlap). */
const bound = new WeakSet<Element>();

/**
 * The site's motion verb for things arriving on the wall: stickers and posters "slap and settle".
 * Elements matching `[data-slap]` inside `scope` land with a small overshoot and a few degrees of rotation.
 * Under reduced motion nothing is hidden or moved.
 */
export function useSlap(scope: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useGsap(
    scope,
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const mine: Element[] = [];
        const claim = (el: Element) => {
          if (bound.has(el)) return false;
          bound.add(el);
          mine.push(el);
          return true;
        };
        gsap.utils.toArray<HTMLElement>('[data-slap]', scope.current).forEach((el) => {
          if (!claim(el)) return;
          const rot = Number(el.dataset.slapRot ?? (Math.random() > 0.5 ? 6 : -6));
          gsap.from(el, {
            y: 40,
            scale: 0.92,
            rotation: rot,
            // opacity, not autoAlpha: hidden-until-scrolled content must stay reachable by keyboard.
            opacity: 0,
            duration: 0.75,
            delay: Number(el.dataset.slapDelay ?? 0),
            ease: 'back.out(1.6)',
            // One-way: once something is on the wall it stays there.
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          });
        });
        gsap.utils.toArray<HTMLElement>('[data-rise]', scope.current).forEach((el) => {
          if (!claim(el)) return;
          gsap.from(el.querySelectorAll('.rise-line > span'), {
            yPercent: 105,
            duration: 0.85,
            stagger: 0.07,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 92%', once: true },
          });
        });
        return () => mine.forEach((el) => bound.delete(el));
      });
    },
    deps,
  );
}
