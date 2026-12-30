import { useCallback, useEffect, useRef, useState } from 'react';
import type { MenuItem } from '@munchup/content';
import { MenuCard } from './MenuCard.tsx';

/** Grid on desktop; on phones and tablets a swipeable snap rail with real prev/next buttons. */
export function MenuRail({ items, placement, label, scroll = false }: { items: MenuItem[]; placement: string; label: string; scroll?: boolean }) {
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  const step = (dir: 1 | -1) => {
    const el = rail.current;
    const card = el?.querySelector('li');
    if (!el || !card) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className={scroll ? 'rail rail--scroll' : 'rail'}>
      <ul ref={rail} className="rail__track" aria-label={label} tabIndex={0}>
        {items.map((item) => (
          <li key={item.slug} className="rail__item">
            <MenuCard item={item} placement={placement} />
          </li>
        ))}
      </ul>
      <div className="rail__controls">
        <button type="button" className="rail__btn" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous bowl">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button type="button" className="rail__btn" onClick={() => step(1)} disabled={edge.end} aria-label="Next bowl">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
