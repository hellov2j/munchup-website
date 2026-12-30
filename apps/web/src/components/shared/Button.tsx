import type { ReactNode, MouseEvent } from 'react';
import { cn } from '../../lib/cn.ts';
import { Link } from '../../app/router.tsx';
import { useConfig } from '../../app/providers.tsx';
import { track } from '../../lib/analytics.ts';
import type { OrderChannel } from '@munchup/content';

export type Tone = 'yellow' | 'blue' | 'cream' | 'red' | 'ink' | 'white';

type Common = { tone?: Tone; size?: 'md' | 'lg' | 'sm'; className?: string; children: ReactNode; arrow?: boolean; icon?: ReactNode };

export function Arrow() {
  return (
    <svg className="btn__arrow" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Face({ children, arrow, icon }: Pick<Common, 'children' | 'arrow' | 'icon'>) {
  return (
    <span className="btn__face">
      {icon}
      <span className="btn__label">{children}</span>
      {arrow && <Arrow />}
    </span>
  );
}

const classes = ({ tone = 'yellow', size = 'md', className }: Common) => cn('btn', `btn--${tone}`, `btn--${size}`, className);

export function ButtonLink({ to, ...p }: Common & { to: string; onClick?: (e: MouseEvent) => void }) {
  return (
    <Link to={to} className={classes(p)} onClick={p.onClick}>
      <Face {...p} />
    </Link>
  );
}

export function Button({ type = 'button', onClick, disabled, ariaLabel, ariaExpanded, ariaControls, ...p }: Common & { type?: 'button' | 'submit'; onClick?: () => void; disabled?: boolean; ariaLabel?: string; ariaExpanded?: boolean; ariaControls?: string }) {
  return (
    <button type={type} className={classes(p)} onClick={onClick} disabled={disabled} aria-label={ariaLabel} aria-expanded={ariaExpanded} aria-controls={ariaControls}>
      <Face {...p} />
    </button>
  );
}

const channelLabel: Record<OrderChannel, string> = { swiggy: 'Order on Swiggy', zomato: 'Order on Zomato', whatsapp: 'Order on WhatsApp' };
const channelEvent = { swiggy: 'click_order_swiggy', zomato: 'click_order_zomato', whatsapp: 'click_whatsapp' } as const;

/** External order link with UTM tags, analytics and a new tab (keeps the menu open behind it). */
export function OrderLink({ channel, placement, item, message, label, ...p }: Partial<Common> & { channel: OrderChannel; placement: string; item?: string; message?: string; label?: string }) {
  const { orderUrl } = useConfig();
  const text = label ?? channelLabel[channel];
  return (
    <a
      className={classes({ tone: p.tone, size: p.size, className: p.className, children: null })}
      href={orderUrl(channel, placement, { item, message })}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track(channelEvent[channel], item ? { placement, item } : { placement })}
    >
      <Face arrow={p.arrow ?? true} icon={p.icon}>
        {p.children ?? text}
        <span className="sr-only"> (opens in a new tab)</span>
      </Face>
    </a>
  );
}
