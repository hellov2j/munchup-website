import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useOrderSheet } from '../../app/providers.tsx';
import { OrderLink } from '../shared/Button.tsx';
import { Link } from '../../app/router.tsx';
import { deliveryAreas } from '@munchup/content';
import { lockScroll } from '../../lib/motion.ts';
import { useReducedMotion } from '../../hooks/useMediaQuery.ts';
import { track } from '../../lib/analytics.ts';

/** "Where are you ordering from?" sheet: shows delivery areas before anyone leaves the site. */
export function OrderSheet() {
  const { isOpen, close, placement } = useOrderSheet();
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    lockScroll(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('a, button');
        const first = f[0];
        const last = f[f.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('a')?.focus());
    return () => {
      document.removeEventListener('keydown', onKey);
      lockScroll(false);
      returnFocus.current?.focus?.();
    };
  }, [isOpen, close]);

  const areas = deliveryAreas.map((a) => a.name);
  const areaText = `${areas.slice(0, -1).join(', ')} and ${areas[areas.length - 1]}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className="sheet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <button type="button" className="sheet__scrim" aria-label="Close order options" tabIndex={-1} onClick={close} />
          <motion.div
            ref={panel}
            className="sheet__panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sheet-title"
            initial={reduced ? { opacity: 0 } : { y: 60, rotate: -2, opacity: 0 }}
            animate={{ y: 0, rotate: 0, opacity: 1 }}
            exit={reduced ? { opacity: 0, transition: { duration: 0.12 } } : { y: 40, opacity: 0, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }}
            transition={reduced ? { duration: 0.15 } : { type: 'spring', stiffness: 300, damping: 22, mass: 0.8 }}
          >
            <button type="button" className="sheet__close" onClick={close} aria-label="Close">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
            </button>
            <p className="sheet__kicker">Pick your app</p>
            <h2 id="sheet-title" className="sheet__title">Where are we sending it?</h2>
            <div className="sheet__options">
              <OrderLink channel="swiggy" placement={placement} tone="yellow" size="lg" label="Swiggy" />
              <OrderLink channel="zomato" placement={placement} tone="red" size="lg" label="Zomato" />
              <OrderLink channel="whatsapp" placement={placement} tone="cream" size="lg" label="WhatsApp" />
            </div>
            <p className="sheet__areas">
              Delivering in <strong>{areaText}</strong> at launch.{' '}
              <Link
                to="/locations"
                className="inline-link"
                onClick={() => {
                  track('open_location_info', { placement: 'order-sheet' });
                  close();
                }}
              >
                Check your area
              </Link>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
