import type { ReactNode } from 'react';
import { cn } from '../../lib/cn.ts';

type Props = { as?: 'h1' | 'h2' | 'h3' | 'p'; lines: ReactNode[]; className?: string; id?: string; lineClassNames?: (string | undefined)[] };

/** Display heading split into masked lines that rise into place (see useSlap's [data-rise]). Text stays one real heading. */
export function Rise({ as: Tag = 'h2', lines, className, id, lineClassNames = [] }: Props) {
  return (
    <Tag className={cn('rise', className)} id={id} data-rise="">
      {lines.map((l, i) => (
        <span key={i} className={cn('rise-line', lineClassNames[i])}>
          <span>{l}</span>
          {i < lines.length - 1 ? ' ' : null}
        </span>
      ))}
    </Tag>
  );
}
