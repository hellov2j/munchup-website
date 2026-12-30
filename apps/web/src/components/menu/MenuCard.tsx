import { useRef, type PointerEvent } from 'react';
import type { MenuItem } from '@munchup/content';
import { Link } from '../../app/router.tsx';
import { Picture } from '../shared/Picture.tsx';
import { OrderLink } from '../shared/Button.tsx';
import { VegMark, SpiceMeter } from '../shared/Marks.tsx';
import { Burst, TornEdge } from '../decorative/Decor.tsx';
import { gsap, prefersReducedMotion } from '../../lib/motion.ts';
import { track } from '../../lib/analytics.ts';
import { cn } from '../../lib/cn.ts';


/** Menu item as a pasted poster: colour block, bowl breaking out of the top, white ticket below. */
export function MenuCard({ item, placement, headingLevel = 3 }: { item: MenuItem; placement: string; headingLevel?: 2 | 3 }) {
  const ref = useRef<HTMLElement>(null);
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const badge = item.badges.includes('popular') ? 'Popular' : item.badges.includes('new') ? 'New' : null;

  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(ref.current, { rotationY: px * 6, rotationX: -py * 5, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
  };
  const onLeave = () => ref.current && gsap.to(ref.current, { rotationY: 0, rotationX: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });

  return (
    <article ref={ref} className={cn('mcard', `mcard--${item.tone}`, item.imageKind === 'photo' && 'mcard--photo')} onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="mcard__top">
        <div className="mcard__media">
          <Picture
            name={item.image}
            alt={item.imageAlt}
            sizes={item.imageKind === 'cutout' ? '(min-width: 1024px) 26vw, 72vw' : '(min-width: 1024px) 30vw, 82vw'}
            className="mcard__pic"
          />
        </div>
        {badge && (
          <Burst className="mcard__badge" tone={item.tone === 'yellow' ? 'red' : 'yellow'}>
            {badge}
          </Burst>
        )}
        <TornEdge position="bottom" fill="var(--munch-white)" className="mcard__tear" variant={item.tone === 'red' ? 1 : 0} />
      </div>
      <div className="mcard__body">
        <div className="mcard__meta">
          <VegMark category={item.category} />
          <SpiceMeter level={item.spiceLevel} />
        </div>
        <H className="mcard__name">
          <Link to={`/menu/${item.slug}`} className="mcard__link" onClick={() => track('click_menu_item', { placement, item: item.slug })}>
            {item.name}
          </Link>
        </H>
        <p className="mcard__desc">{item.description}</p>
        <p className="mcard__price">{item.price ? `₹${item.price}` : item.priceLabel}</p>
        <div className="mcard__actions">
          <OrderLink channel="swiggy" placement={placement} item={item.slug} tone="blue" size="sm" label="Order this" />
          <Link to={`/menu/${item.slug}`} className="mcard__more" aria-label={`Details for ${item.name}`}>
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}
