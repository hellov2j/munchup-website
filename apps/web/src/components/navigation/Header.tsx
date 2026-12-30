import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link, useIsActive, useRouter } from '../../app/router.tsx';
import { useOrderSheet } from '../../app/providers.tsx';
import { Wordmark } from '../shared/Wordmark.tsx';
import { Button } from '../shared/Button.tsx';
import { cn } from '../../lib/cn.ts';
import { lockScroll, ScrollTrigger } from '../../lib/motion.ts';
import { useReducedMotion } from '../../hooks/useMediaQuery.ts';

export const navItems = [
  { to: '/menu', label: 'Menu' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/about', label: 'About' },
  { to: '/locations', label: 'Locations' },
];

/** Text colour of the header while it floats over each route's first section. */
export type HeaderTone = 'light' | 'dark';

function NavLink({ to, label, onClick, className }: { to: string; label: string; onClick?: () => void; className?: string }) {
  const active = useIsActive(to);
  return (
    <Link to={to} className={cn(className, active && 'is-active')} aria-current={active ? 'page' : undefined} onClick={onClick}>
      <span className="navlink__text">{label}</span>
    </Link>
  );
}

export function Header({ tone }: { tone: HeaderTone }) {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const sheet = useOrderSheet();
  const { navId } = useRouter();
  const menuBtn = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const st = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => setSolid(s.scroll() > 48) });
    setSolid(window.scrollY > 48);
    return () => st.kill();
  }, [navId]);

  useEffect(() => setOpen(false), [navId]);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuBtn.current?.focus();
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const f = drawerRef.current.querySelectorAll<HTMLElement>('a, button');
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
    requestAnimationFrame(() => drawerRef.current?.querySelector<HTMLElement>('a')?.focus());
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className={cn('header', solid || open ? 'is-solid' : `is-${tone}`, open && 'is-open')}>
      <div className="header__bar">
        <Link to="/" className="header__logo" aria-label="munchUP home">
          <Wordmark decorative />
        </Link>
        <nav className="header__nav" aria-label="Main">
          <ul>
            {navItems.map((n) => (
              <li key={n.to}>
                <NavLink {...n} className="navlink" />
              </li>
            ))}
          </ul>
        </nav>
        <div className="header__actions">
          <Button tone="yellow" size="sm" className="header__order" onClick={() => sheet.open('header')} ariaLabel="Order now: choose Swiggy, Zomato or WhatsApp">
            Order now
          </Button>
          <button
            ref={menuBtn}
            type="button"
            className="header__burger"
            aria-expanded={open}
            aria-controls="mobile-drawer"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((o) => !o)}
          >
            <span className="burger" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-drawer"
            ref={drawerRef}
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0 0 0% 0)' }}
            exit={reduced ? { opacity: 0 } : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: reduced ? 0.15 : 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <nav aria-label="Mobile">
              <ul className="drawer__list">
                {[{ to: '/', label: 'Home' }, ...navItems].map((n, i) => (
                  <motion.li
                    key={n.to}
                    initial={reduced ? false : { y: 60, opacity: 0, rotate: -3 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22, mass: 0.8, delay: reduced ? 0 : 0.18 + i * 0.06 }}
                  >
                    <NavLink {...n} className="drawer__link" onClick={close} />
                  </motion.li>
                ))}
              </ul>
            </nav>
            <motion.div
              className="drawer__foot"
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 0.5, duration: 0.4 }}
            >
              <Button
                tone="yellow"
                size="lg"
                arrow
                onClick={() => {
                  close();
                  sheet.open('drawer');
                }}
              >
                Order now
              </Button>
              <p className="drawer__note">Delivering in FC Road, Viman Nagar and Baner.</p>
              <Link to="/contact" className="drawer__small" onClick={close}>
                Contact
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
