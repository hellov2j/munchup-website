import { useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { menu, menuFilters, filterMenu, isMenuFilter, type MenuFilterId } from '@munchup/content';
import { useRouter } from '../app/router.tsx';
import { PageHero } from '../components/shared/PageHero.tsx';
import { MenuCard } from '../components/menu/MenuCard.tsx';
import { FinalCta } from '../components/sections/HomeSections.tsx';
import { Picture } from '../components/shared/Picture.tsx';
import { useReducedMotion } from '../hooks/useMediaQuery.ts';
import { track } from '../lib/analytics.ts';
import { cn } from '../lib/cn.ts';
import { ScrollTrigger } from '../lib/motion.ts';

export default function Menu() {
  const { location, setSearch } = useRouter();
  const reduced = useReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const params = new URLSearchParams(location.search);
  const raw = params.get('filter');
  const filter: MenuFilterId = isMenuFilter(raw) ? raw : 'all';
  const items = useMemo(() => filterMenu(menu, filter), [filter]);

  const choose = (id: MenuFilterId) => {
    const next = new URLSearchParams(location.search);
    if (id === 'all') next.delete('filter');
    else next.set('filter', id);
    setSearch(next);
    if (id === 'veg') track('select_veg_filter', { placement: 'menu' });
    if (id === 'nonveg') track('select_nonveg_filter', { placement: 'menu' });
    requestAnimationFrame(() => ScrollTrigger.refresh());
  };

  return (
    <>
      <PageHero
        tone="yellow"
        kicker="Menu"
        lines={['The full', 'loadout.']}
        lede={<p>Every bowl starts with the same air-fried fries. What goes on top is up to you. Prices, offers and delivery times are on Swiggy and Zomato.</p>}
        aside={<Picture name="menu-lineup" alt="Three loaded fries bowls from above: paneer tikka, spiced chicken and chilli tofu, on blue, red and yellow paper" sizes="(min-width: 1024px) 40vw, 92vw" eager />}
        className="phero--menu"
      />
      <section className="menu-page" aria-labelledby="menu-list-title">
        <div className="wrap">
          <div className="filters">
            <h2 id="menu-list-title" className="filters__title">
              {filter === 'all' ? 'All bowls' : `${menuFilters.find((f) => f.id === filter)?.label} bowls`}
              <span className="filters__count">{items.length}</span>
            </h2>
            <div className="filters__group" role="group" aria-label="Filter the menu">
              {menuFilters.map((f) => (
                <button key={f.id} type="button" className={cn('chip chip--lg', filter === f.id && 'is-on')} aria-pressed={filter === f.id} onClick={() => choose(f.id)}>
                  {f.id === 'veg' && <span className="chip__dot is-veg" aria-hidden="true" />}
                  {f.id === 'nonveg' && <span className="chip__dot is-nonveg" aria-hidden="true" />}
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <div ref={gridRef} className="menu-grid" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              {items.map((item, i) => (
                <motion.div
                  key={item.slug}
                  layout={!reduced}
                  className="menu-grid__cell"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, y: 40, rotate: i % 2 ? 3 : -3, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.9, rotate: -4 }}
                  transition={reduced ? { duration: 0.2 } : { type: 'spring', stiffness: 300, damping: 24, mass: 0.8, delay: i * 0.04 }}
                >
                  <MenuCard item={item} placement="menu" headingLevel={3} />
                </motion.div>
              ))}
            </AnimatePresence>
            {items.length === 0 && (
              <div className="menu-empty">
                <p>Nothing on the wall for this one yet.</p>
                <button type="button" className="inline-link inline-link--strong" onClick={() => choose('all')}>
                  Show all bowls
                </button>
              </div>
            )}
          </div>
          <p className="menu-note">
            Looking for vegan? We will mark bowls vegan once every sauce is confirmed. Allergic to something? Message us on WhatsApp before you order.
          </p>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
