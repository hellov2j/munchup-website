import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'power3.out', duration: 0.7 });
gsap.config({ nullTargetWarn: false });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };

export const REDUCED = '(prefers-reduced-motion: reduce)';
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
/** Desktop stage mode for the pinned story. Kept in sync with story.css. */
export const STAGE_MQ = '(min-width: 1024px) and (min-height: 620px) and (prefers-reduced-motion: no-preference)';

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia(REDUCED).matches;

let lenis: Lenis | null = null;

/** Lenis on GSAP's ticker so scroll, ScrollTrigger and every tween share one clock. Off under reduced motion. */
export function initSmoothScroll() {
  if (lenis || prefersReducedMotion()) return;
  lenis = new Lenis({ lerp: 0.14, smoothWheel: true, wheelMultiplier: 1, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export function scrollToTop() {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  window.scrollTo(0, 0);
}

export function lockScroll(locked: boolean) {
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle('is-locked', locked);
}

/** Runs a tween/timeline only while `el` is on screen. Keeps idle loops cheap. */
export function playWhileVisible(el: Element, anim: gsap.core.Animation) {
  anim.pause();
  return ScrollTrigger.create({
    trigger: el,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => (self.isActive ? anim.play() : anim.pause()),
  });
}
