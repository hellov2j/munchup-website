import { cn } from '../../lib/cn.ts';

/** Live-text wordmark: "munch" + "UP" with the red burst. */
export function Wordmark({ className, decorative = false }: { className?: string; decorative?: boolean }) {
  return (
    <span className={cn('wordmark', className)} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : 'munchUP'} role={decorative ? undefined : 'img'}>
      <span className="wordmark__munch">munch</span>
      <span className="wordmark__up">UP</span>
      <svg className="wordmark__burst" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M5 13 L11 11" />
        <path d="M7 4.5 L12 8.5" />
        <path d="M14.5 1.5 L14.5 7.5" />
      </svg>
    </span>
  );
}
