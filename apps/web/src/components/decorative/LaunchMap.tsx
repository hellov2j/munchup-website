import { deliveryAreas } from '@munchup/content';

/** Hand-drawn style launch map poster. Positions are roughly west to east, not to scale. */
export function LaunchMap() {
  const pins = [
    { slug: 'baner', x: 90, y: 120, tone: 'var(--munch-blue)', ink: 'var(--munch-cream)', rot: -6 },
    { slug: 'fc-road', x: 250, y: 230, tone: 'var(--munch-red)', ink: 'var(--munch-ink)', rot: 4 },
    { slug: 'viman-nagar', x: 410, y: 130, tone: 'var(--munch-yellow)', ink: 'var(--munch-ink)', rot: -3 },
  ];
  return (
    <figure className="lmap">
      <svg viewBox="0 0 520 380" role="img" aria-label="Sketch of the munchUP launch map: Baner in the west, FC Road in the centre, Viman Nagar in the east of Pune">
        <rect x="6" y="6" width="508" height="368" rx="10" className="lmap__paper" />
        <path d="M10 300 C 90 250, 150 330, 230 290 S 360 250, 420 300 S 500 330, 512 300" className="lmap__river" />
        <path d="M40 60 L 480 70 M 60 200 L 470 190 M 120 30 L 140 350 M 380 25 L 360 355" className="lmap__road" />
        <path d="M90 120 C 160 160, 200 200, 250 230 C 300 200, 350 160, 410 130" className="lmap__route" />
        {pins.map((p) => {
          const a = deliveryAreas.find((d) => d.slug === p.slug)!;
          return (
            <g key={p.slug} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}>
              <circle r="15" fill={p.tone} className="lmap__pin" />
              <circle r="5" fill="var(--munch-ink)" />
              <g transform="translate(0 -46)">
                <rect x={-a.name.length * 6.4 - 14} y="-20" width={a.name.length * 12.8 + 28} height="38" rx="19" fill={p.tone} className="lmap__label-bg" />
                <text textAnchor="middle" y="8" fill={p.ink} className="lmap__label">
                  {a.name.toUpperCase()}
                </text>
              </g>
            </g>
          );
        })}
        <text x="474" y="352" textAnchor="end" className="lmap__note">
          Pune, not to scale
        </text>
      </svg>
    </figure>
  );
}
