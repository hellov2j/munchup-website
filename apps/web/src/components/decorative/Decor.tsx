import { useId, useRef, type CSSProperties, type ReactNode } from 'react';
import { cn } from '../../lib/cn.ts';
import { useGsap } from '../../hooks/useGsap.ts';
import { gsap, MOTION_OK, playWhileVisible } from '../../lib/motion.ts';

/** Hot air rising off a bowl. The idle heartbeat of the site: always moving a little, paused off screen. */
export function Steam({ className, active = true, style }: { className?: string; active?: boolean; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  useGsap(
    ref,
    () => {
      if (!active) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const paths = gsap.utils.toArray<SVGPathElement>('path', ref.current!);
        const tl = gsap.timeline({ repeat: -1 });
        paths.forEach((p, i) => {
          const len = p.getTotalLength();
          gsap.set(p, { strokeDasharray: `${len * 0.42} ${len}`, strokeDashoffset: len });
          const at = i * 1.05;
          tl.fromTo(p, { strokeDashoffset: len * 1.1, y: 10 }, { strokeDashoffset: -len * 0.5, y: -26, duration: 3.2, ease: 'sine.inOut' }, at);
          tl.fromTo(p, { opacity: 0 }, { opacity: 0.85, duration: 0.9, ease: 'sine.out' }, at);
          tl.to(p, { opacity: 0, duration: 1, ease: 'sine.in' }, at + 2.2);
        });
        const st = playWhileVisible(ref.current!, tl);
        return () => {
          st.kill();
          tl.kill();
        };
      });
    },
    [active],
  );
  return (
    <div ref={ref} className={cn('steam', className)} style={style} aria-hidden="true">
      <svg viewBox="0 0 200 160" preserveAspectRatio="xMidYMax meet">
        <path d="M60 150 C 40 120, 80 100, 60 70 S 70 20, 58 4" />
        <path d="M100 152 C 82 122, 122 100, 100 68 S 112 22, 100 2" />
        <path d="M140 150 C 122 118, 160 98, 140 70 S 150 24, 142 6" />
      </svg>
    </div>
  );
}

/** Circular "AIR-FRIED" stamp with slowly rotating ring text. */
export function Stamp({ className, label = 'AIR-FRIED', ring = 'AIR-FRIED • LESS OIL • MORE CRUNCH • ', tone = 'yellow' }: { className?: string; label?: string; ring?: string; tone?: 'yellow' | 'red' | 'cream' | 'blue' }) {
  const ref = useRef<HTMLDivElement>(null);
  useGsap(ref, () => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const t = gsap.to(ref.current!.querySelector('.stamp__ring'), { rotation: 360, duration: 22, ease: 'none', repeat: -1, transformOrigin: '50% 50%' });
      const st = playWhileVisible(ref.current!, t);
      return () => {
        st.kill();
        t.kill();
      };
    });
  });
  const id = `ring${useId().replace(/:/g, '')}`;
  return (
    <div ref={ref} className={cn('stamp', `stamp--${tone}`, className)} aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <path id={id} d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0" />
        </defs>
        <circle cx="100" cy="100" r="96" className="stamp__disc" />
        <circle cx="100" cy="100" r="52" className="stamp__inner" />
        <g className="stamp__ring">
          <text>
            <textPath href={`#${id}`} startOffset="0">
              {ring.repeat(2)}
            </textPath>
          </text>
        </g>
      </svg>
      <span className="stamp__label">{label}</span>
    </div>
  );
}

const splatPaths = [
  'M98 8c14 0 18 22 30 24s26-14 36-4-4 26 4 36 30 4 30 18-22 16-24 28 16 26 6 36-26-4-36 4-6 30-20 30-16-22-28-24-26 14-36 4 4-26-4-36S8 120 8 106s22-16 24-28S16 52 26 42s26 4 36-4 22-30 36-30z',
  'M104 6c18 4 10 26 24 32s30-10 38 2-10 24-2 36 32 10 30 26-28 10-32 24 14 30 0 38-26-12-38-6-14 34-30 32-10-28-24-32-32 12-38-2 12-26 4-38-32-6-30-22 30-14 32-28-16-28-2-38 28 8 38 0 12-34 30-34z',
  'M92 10c16-6 22 18 36 20s22-16 34-6-2 24 6 34 32 2 32 18-26 14-26 28 22 22 12 34-28-2-38 6-4 32-20 32-18-24-32-24-24 20-36 10 2-28-8-38-32-4-30-20 26-14 28-28-18-26-6-36 26 6 36-2 8-24 24-30z',
];

/** Sauce splat sticker with a label. Text stays real text. */
export function Splat({ label, tone = 'red', variant = 0, className, style }: { label: string; tone?: 'red' | 'blue' | 'ink' | 'yellow' | 'orange'; variant?: 0 | 1 | 2; className?: string; style?: CSSProperties }) {
  return (
    <div className={cn('splat', `splat--${tone}`, className)} style={style}>
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <path d={splatPaths[variant]} />
        <circle cx="178" cy="30" r="9" />
        <circle cx="24" cy="176" r="6" />
      </svg>
      <span className="splat__label">{label}</span>
    </div>
  );
}

/** Starburst sticker (badges like POPULAR, NEW). */
export function Burst({ children, tone = 'yellow', className, style }: { children: ReactNode; tone?: 'yellow' | 'red' | 'blue' | 'cream' | 'orange'; className?: string; style?: CSSProperties }) {
  const pts = Array.from({ length: 28 }, (_, i) => {
    const r = i % 2 ? 78 : 98;
    const a = (i / 28) * Math.PI * 2;
    return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');
  return (
    <span className={cn('burst', `burst--${tone}`, className)} style={style}>
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
        <polygon points={pts} />
      </svg>
      <span className="burst__label">{children}</span>
    </span>
  );
}

/** Torn paper edge between sections. `fill` is the colour of the section it belongs to. */
export function TornEdge({ position = 'top', fill, className, variant = 0 }: { position?: 'top' | 'bottom'; fill: string; className?: string; variant?: 0 | 1 }) {
  const d = [
    'M0 40 L0 18 L38 22 L70 10 L112 20 L150 6 L196 16 L240 4 L282 18 L330 8 L372 22 L420 6 L466 16 L512 2 L560 18 L604 8 L650 20 L700 4 L748 16 L790 6 L840 20 L884 8 L930 18 L980 4 L1024 16 L1070 6 L1116 22 L1160 8 L1210 18 L1254 4 L1300 16 L1350 6 L1400 20 L1440 10 L1440 40 Z',
    'M0 40 L0 10 L46 20 L88 6 L130 18 L180 4 L224 20 L270 10 L320 22 L360 6 L410 16 L452 4 L500 20 L548 10 L590 22 L640 6 L686 18 L730 4 L780 20 L826 8 L870 22 L916 6 L960 18 L1008 4 L1050 20 L1100 8 L1146 18 L1190 4 L1240 22 L1284 8 L1330 18 L1376 4 L1420 18 L1440 8 L1440 40 Z',
  ][variant];
  return (
    <svg className={cn('torn', `torn--${position}`, className)} viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={d} fill={fill} />
    </svg>
  );
}

/** Hand-drawn arrow. */
export function DoodleArrow({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg className={cn('doodle-arrow', className)} style={style} viewBox="0 0 120 80" aria-hidden="true" focusable="false">
      <path d="M6 14 C 30 6, 70 8, 92 44" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M76 42 L94 50 L98 30" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Infinite ticker on GSAP's clock. Duplicate track is aria-hidden. */
export function Ticker({ items, className, speed = 40 }: { items: string[]; className?: string; speed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useGsap(ref, () => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const track = ref.current!.querySelector<HTMLElement>('.ticker__track')!;
      const w = track.scrollWidth / 2;
      // xPercent keeps the loop seamless even if fonts swap after measuring.
      const t = gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, duration: Math.max(12, w / speed), ease: 'none', repeat: -1 });
      const st = playWhileVisible(ref.current!, t);
      return () => {
        st.kill();
        t.kill();
      };
    });
  });
  const row = (hidden: boolean) => (
    <span className="ticker__row" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <span key={i} className="ticker__item">
          {it}
          <svg viewBox="0 0 20 20" width="22" height="22" aria-hidden="true" className="ticker__star">
            <path d="M10 0 L12.4 7.6 L20 10 L12.4 12.4 L10 20 L7.6 12.4 L0 10 L7.6 7.6 Z" />
          </svg>
        </span>
      ))}
    </span>
  );
  return (
    <div ref={ref} className={cn('ticker', className)}>
      <div className="ticker__track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

/** Strip of masking tape for pasted posters. */
export function Tape({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span className={cn('tape', className)} style={style} aria-hidden="true" />;
}
