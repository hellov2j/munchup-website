import { useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { findMenuItem, menu } from '@munchup/content';
import { useRouter, Link } from '../app/router.tsx';
import { Picture } from '../components/shared/Picture.tsx';
import { OrderLink } from '../components/shared/Button.tsx';
import { VegMark, SpiceMeter } from '../components/shared/Marks.tsx';
import { Burst, Steam, TornEdge } from '../components/decorative/Decor.tsx';
import { MenuRail } from '../components/menu/MenuRail.tsx';
import { useGsap } from '../hooks/useGsap.ts';
import { useReducedMotion } from '../hooks/useMediaQuery.ts';
import { gsap, MOTION_OK } from '../lib/motion.ts';
import { cn } from '../lib/cn.ts';
import NotFound from './NotFound.tsx';

export default function MenuItemPage() {
  const { match } = useRouter();
  const slug = match.name === 'item' ? match.params.slug : '';
  const item = findMenuItem(slug);
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [open, setOpen] = useState<number | null>(null);

  useGsap(
    ref,
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.to('.item__pic img', { rotation: 8, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 0.6 } });
      });
    },
    [slug],
  );

  if (!item) return <NotFound />;
  const others = menu.filter((m) => m.slug !== item.slug);
  const words = item.name.split(' ');
  const mid = Math.ceil(words.length / 2);
  const lines = [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];

  return (
    <>
      <section ref={ref} className={cn('item', `item--${item.tone}`)} aria-labelledby="item-title">
        <div className="wrap item__grid">
          <div className={cn('item__media', item.imageKind === 'photo' && 'item__media--photo')}>
            <p className="item__word" aria-hidden="true">
              {item.shortName}
            </p>
            <div className="item__disc" aria-hidden="true" />
            {item.imageKind === 'cutout' && <Steam className="item__steam" />}
            <Picture name={item.image} alt={item.imageAlt} sizes="(min-width: 1024px) 44vw, 88vw" className="item__pic intro intro--spin" eager />
            {item.badges.includes('popular') && (
              <Burst className="item__badge" tone="yellow">
                Most
                <br />
                ordered
              </Burst>
            )}
            {item.badges.includes('new') && (
              <Burst className="item__badge" tone="red">
                New on
                <br />
                the wall
              </Burst>
            )}
          </div>
          <div className="item__copy">
            <Link to="/menu" className="item__back">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Back to the menu
            </Link>
            <h1 id="item-title" className="item__title" tabIndex={-1}>
              {lines.map((l, i) => (
                <span key={i} className="item__line">
                  <span className="intro intro--rise" style={{ '--d': `${i * 80}ms` } as CSSProperties}>
                    {l}
                  </span>
                  {i === 0 ? ' ' : null}
                </span>
              ))}
            </h1>
            <div className="item__meta">
              <VegMark category={item.category} />
              <SpiceMeter level={item.spiceLevel} />
              <span className="item__tag">Air-fried</span>
            </div>
            <p className="item__desc">{item.longDescription}</p>

            <h2 className="item__h">What goes in</h2>
            <ul className="ingredients">
              {item.ingredients.map((ing, i) => {
                const isOpen = open === i;
                return (
                  <li key={ing.name}>
                    <button type="button" className={cn('ingredient', isOpen && 'is-open')} aria-expanded={isOpen} aria-controls={`ing-${i}`} onClick={() => setOpen(isOpen ? null : i)}>
                      <span>{ing.name}</span>
                      <span className="ingredient__plus" aria-hidden="true">
                        +
                      </span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.p
                          id={`ing-${i}`}
                          className="ingredient__note"
                          initial={reduced ? { opacity: 0 } : { opacity: 0, height: 0, y: -6 }}
                          animate={reduced ? { opacity: 1 } : { opacity: 1, height: 'auto', y: 0 }}
                          exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0, y: -6 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        >
                          {ing.note}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
            <p className="item__price">{item.price ? `₹${item.price}` : item.priceLabel}</p>
            <div className="item__ctas">
              <OrderLink channel="swiggy" placement="item" item={item.slug} tone="yellow" size="md" label="Order on Swiggy" />
              <OrderLink channel="zomato" placement="item" item={item.slug} tone="cream" size="md" label="Zomato" />
              <OrderLink channel="whatsapp" placement="item" item={item.slug} tone="ink" size="md" label="WhatsApp" message={`Hi munchUP, I want to order the ${item.name}.`} />
            </div>
            <p className="item__allergy">Allergy or a question about ingredients? Message us on WhatsApp before you order. Recipes and preparation may vary.</p>
          </div>
        </div>
        <TornEdge position="bottom" fill="var(--munch-cream)" />
      </section>
      <section className="others" aria-labelledby="others-title">
        <div className="wrap">
          <h2 id="others-title" className="display-3">
            Also on the wall
          </h2>
          <MenuRail items={others.slice(0, 3)} placement="item-others" label="Other bowls" />
        </div>
      </section>
    </>
  );
}
