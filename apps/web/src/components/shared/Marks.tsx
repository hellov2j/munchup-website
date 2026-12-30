import { categoryLabel, spiceLabel, type Category, type SpiceLevel } from '@munchup/content';
import { cn } from '../../lib/cn.ts';

/** Indian food mark (square + dot for veg, square + triangle for non-veg) plus a text label. Never colour alone. */
export function VegMark({ category, className, showLabel = true }: { category: Category; className?: string; showLabel?: boolean }) {
  const nonveg = category === 'nonveg';
  const mixed = category === 'mixed';
  return (
    <span className={cn('vegmark', nonveg && 'vegmark--nonveg', mixed && 'vegmark--mixed', className)}>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false">
        <rect x="1.5" y="1.5" width="17" height="17" rx="2" fill="#fffdf8" stroke="currentColor" strokeWidth="2" />
        {nonveg ? <path d="M10 5 L15 14 H5 Z" fill="currentColor" /> : mixed ? <path d="M10 4.5 a5.5 5.5 0 0 1 0 11 Z" fill="currentColor" /> : <circle cx="10" cy="10" r="4.6" fill="currentColor" />}
      </svg>
      {showLabel ? <span>{categoryLabel[category]}</span> : <span className="sr-only">{categoryLabel[category]}</span>}
    </span>
  );
}

function Chilli({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false" className={cn('chilli', on && 'is-on')}>
      <path d="M15.5 4.5c1.6-.3 2.7.4 3 1.6-2.1 0-3.1 1-3.4 2.6-1 5.3-5.3 10.6-11.6 10.8 4-2.2 6.4-6.7 7.6-10.7.5-1.9 2-3.4 4.4-4.3z" fill="currentColor" />
      <path d="M17.2 4.6c.3-1.3 1-2.1 2.3-2.4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SpiceMeter({ level, className }: { level: SpiceLevel; className?: string }) {
  return (
    <span className={cn('spice', className)}>
      <span className="spice__icons" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <Chilli key={n} on={level >= n} />
        ))}
      </span>
      <span className="spice__label">{spiceLabel[level]}</span>
    </span>
  );
}
