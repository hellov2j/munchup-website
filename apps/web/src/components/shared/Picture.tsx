import manifest from '../../content/asset-manifest.json';
import { cn } from '../../lib/cn.ts';
import type { CSSProperties } from 'react';

type Entry = { width: number; height: number; widths: number[]; alpha: boolean };
const assets = manifest as Record<string, Entry>;

export type AssetName = keyof typeof manifest;

type Props = {
  name: AssetName | string;
  alt: string;
  sizes: string;
  eager?: boolean;
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
  draggable?: boolean;
};

export function assetSize(name: string) {
  const a = assets[name];
  return a ? { width: a.width, height: a.height } : { width: 1, height: 1 };
}

/** Responsive AVIF/WebP picture with intrinsic width/height so nothing shifts while loading. */
export function Picture({ name, alt, sizes, eager, className, imgClassName, style, draggable = false }: Props) {
  const a = assets[name];
  if (!a) return null;
  const set = (ext: string) => a.widths.map((w) => `/img/${name}-${w}.${ext} ${w}w`).join(', ');
  const fallbackW = a.widths[Math.min(1, a.widths.length - 1)];
  return (
    <picture className={cn('picture', className)} style={style}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        className={imgClassName}
        src={`/img/${name}-${fallbackW}.webp`}
        alt={alt}
        width={a.width}
        height={a.height}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
        draggable={draggable}
      />
    </picture>
  );
}
