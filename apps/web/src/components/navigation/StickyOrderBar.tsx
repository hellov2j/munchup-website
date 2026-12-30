import { useEffect, useState } from 'react';
import { useOrderSheet } from '../../app/providers.tsx';
import { useRouter } from '../../app/router.tsx';
import { ScrollTrigger } from '../../lib/motion.ts';
import { cn } from '../../lib/cn.ts';
import { OrderLink } from '../shared/Button.tsx';

/** Phone-only bar: appears after the first viewport, steps aside when the final CTA or footer is on screen. */
export function StickyOrderBar() {
  const sheet = useOrderSheet();
  const { navId, match } = useRouter();
  const [past, setPast] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const a = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (s) => setPast(s.scroll() > window.innerHeight * 0.9) });
    const endEl = document.querySelector('[data-order-end]') ?? document.querySelector('.footer');
    const b = endEl ? ScrollTrigger.create({ trigger: endEl, start: 'top bottom', end: 'max', onToggle: (s) => setAtEnd(s.isActive), onLeave: () => setAtEnd(true) }) : null;
    return () => {
      a.kill();
      b?.kill();
    };
  }, [navId]);

  const show = past && !atEnd && !sheet.isOpen && match.name !== 'contact';
  return (
    <div className={cn('orderbar', show && 'is-shown')} aria-hidden={!show} inert={!show || undefined}>
      <button type="button" className="orderbar__main" onClick={() => sheet.open('sticky-bar')} tabIndex={show ? 0 : -1}>
        <span>Order now</span>
        <span className="orderbar__sub">Swiggy, Zomato or WhatsApp</span>
      </button>
      <OrderLink channel="whatsapp" placement="sticky-bar" tone="cream" size="sm" className="orderbar__wa" arrow={false} label="Chat" />
    </div>
  );
}
