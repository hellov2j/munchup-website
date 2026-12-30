import { useRef, type CSSProperties, type ReactNode } from 'react';
import { cn } from '../../lib/cn.ts';
import { useGsap } from '../../hooks/useGsap.ts';
import { gsap, MOTION_OK } from '../../lib/motion.ts';
import { TornEdge } from '../decorative/Decor.tsx';

type Props = {
  tone: 'blue' | 'red' | 'yellow' | 'cream' | 'orange';
  kicker?: string;
  lines: ReactNode[];
  lede?: ReactNode;
  children?: ReactNode;
  aside?: ReactNode;
  edge?: string;
  className?: string;
};

/** Inner-page poster header: big masked h1 lines on a colour field with a torn bottom edge. */
export function PageHero({ tone, kicker, lines, lede, children, aside, edge = 'var(--munch-cream)', className }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGsap(ref, () => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // Entrances are CSS (.intro) so server-rendered text is never hidden by JS. Scroll parallax only here.
      gsap.to('.phero__title', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 0.6 } });
    });
  });
  return (
    <section ref={ref} className={cn('phero', `phero--${tone}`, className)}>
      <div className="wrap phero__inner">
        <div className="phero__copy">
          {kicker && <p className="phero__kicker">{kicker}</p>}
          <h1 className="phero__title" tabIndex={-1}>
            {lines.map((l, i) => (
              <span key={i} className="phero__line">
                <span className="intro intro--rise" style={{ '--d': `${i * 80}ms` } as CSSProperties}>
                  {l}
                </span>
                {i < lines.length - 1 ? ' ' : null}
              </span>
            ))}
          </h1>
          {lede && <div className="phero__lede">{lede}</div>}
          {children}
        </div>
        {aside && <div className="phero__aside intro intro--slap" style={{ '--d': '220ms' } as CSSProperties}>{aside}</div>}
      </div>
      <TornEdge position="bottom" fill={edge} />
    </section>
  );
}
