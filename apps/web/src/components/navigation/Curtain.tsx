import { useEffect, useRef } from 'react';
import { useRouter } from '../../app/router.tsx';
import { gsap, prefersReducedMotion, ScrollTrigger, scrollToTop } from '../../lib/motion.ts';
import { Wordmark } from '../shared/Wordmark.tsx';

/** Route transition: a cobalt poster with torn edges slides up over the page, the wordmark slaps on, the page swaps. */
export function Curtain() {
  const { registerTransition } = useRouter();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const panel = el.querySelector('.curtain__panel')!;
    const mark = el.querySelector('.curtain__mark')!;
    registerTransition({
      cover: () =>
        new Promise<void>((resolve) => {
          gsap.killTweensOf([el, panel, mark]);
          gsap.set(el, { autoAlpha: 1 });
          if (prefersReducedMotion()) {
            gsap.fromTo(panel, { yPercent: 0, opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'none', onComplete: resolve });
            gsap.set(mark, { opacity: 1, scale: 1, rotation: 0 });
            return;
          }
          gsap
            .timeline({ onComplete: resolve })
            .fromTo(panel, { yPercent: 105, opacity: 1 }, { yPercent: 0, duration: 0.55, ease: 'power3.inOut' })
            .fromTo(mark, { scale: 1.5, rotation: -10, opacity: 0 }, { scale: 1, rotation: -4, opacity: 1, duration: 0.42, ease: 'back.out(2.2)' }, '-=0.18');
        }),
      reveal: () =>
        new Promise<void>((resolve) => {
          scrollToTop();
          ScrollTrigger.refresh();
          const done = () => {
            gsap.set(el, { autoAlpha: 0 });
            resolve();
            const h1 = document.querySelector<HTMLElement>('#main h1');
            (h1 ?? document.getElementById('main'))?.focus({ preventScroll: true });
          };
          if (prefersReducedMotion()) {
            gsap.to(panel, { opacity: 0, duration: 0.15, ease: 'none', onComplete: done });
            return;
          }
          gsap
            .timeline({ onComplete: done, delay: 0.08 })
            .to(mark, { scale: 0.9, opacity: 0, duration: 0.2, ease: 'power2.in' })
            .to(panel, { yPercent: -105, duration: 0.6, ease: 'power3.inOut' }, '-=0.05');
        }),
    });
    return () => registerTransition(null);
  }, [registerTransition]);

  return (
    <div ref={root} className="curtain" aria-hidden="true">
      <div className="curtain__panel">
        <svg className="curtain__edge curtain__edge--top" viewBox="0 0 1440 40" preserveAspectRatio="none">
          <path d="M0 40 L0 18 L48 26 L96 8 L150 22 L200 6 L256 20 L310 4 L366 18 L420 8 L474 24 L530 6 L586 20 L640 4 L700 18 L760 6 L816 22 L872 8 L930 20 L986 4 L1040 18 L1100 6 L1156 22 L1210 8 L1268 20 L1324 4 L1380 18 L1440 6 L1440 40 Z" />
        </svg>
        <div className="curtain__mark">
          <Wordmark decorative />
        </div>
        <svg className="curtain__edge curtain__edge--bottom" viewBox="0 0 1440 40" preserveAspectRatio="none">
          <path d="M0 0 L0 22 L52 14 L104 32 L160 16 L212 34 L270 18 L326 36 L380 20 L436 32 L494 14 L548 30 L604 16 L660 36 L716 20 L772 32 L828 14 L884 30 L940 18 L996 36 L1052 20 L1108 32 L1164 16 L1220 34 L1276 18 L1332 30 L1388 14 L1440 28 L1440 0 Z" />
        </svg>
      </div>
    </div>
  );
}
