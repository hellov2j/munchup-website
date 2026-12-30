import { useId, useRef, useState, type FormEvent } from 'react';
import { deliveryAreas, mapsUrl, matchArea, type AreaMatch } from '@munchup/content';
import { PageHero } from '../components/shared/PageHero.tsx';
import { OrderLink } from '../components/shared/Button.tsx';
import { Picture } from '../components/shared/Picture.tsx';
import { FinalCta } from '../components/sections/HomeSections.tsx';
import { LaunchMap } from '../components/decorative/LaunchMap.tsx';
import { useConfig } from '../app/providers.tsx';
import { useSlap } from '../hooks/useSlap.ts';
import { track } from '../lib/analytics.ts';
import { cn } from '../lib/cn.ts';

export default function Locations() {
  const ref = useRef<HTMLDivElement>(null);
  useSlap(ref);
  const { config } = useConfig();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<AreaMatch>({ kind: 'empty' });
  const id = useId();

  const check = (e: FormEvent) => {
    e.preventDefault();
    const r = matchArea(query);
    setResult(r);
    track('open_location_info', { placement: 'checker', area: r.kind === 'match' ? r.area.slug : r.kind });
  };

  return (
    <div ref={ref}>
      <PageHero
        tone="yellow"
        kicker="Delivery areas"
        lines={['Pune,', 'load up.']}
        lede={<p>We are launching in three neighbourhoods. Type yours and we will tell you straight.</p>}
        aside={<LaunchMap />}
      >
        <form className="checker" onSubmit={check} role="search" aria-label="Check delivery area">
          <label htmlFor={id} className="checker__label">
            Your area
          </label>
          <div className="checker__row">
            <input
              id={id}
              className="checker__input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Balewadi, Deccan, Kalyani Nagar"
              autoComplete="address-level3"
              enterKeyHint="search"
            />
            <button type="submit" className="checker__btn">
              Check
            </button>
          </div>
          <div className={cn('checker__result', result.kind !== 'empty' && 'is-shown', result.kind === 'match' && 'is-yes')} aria-live="polite">
            {result.kind === 'match' && (
              <>
                <p>
                  <strong>Yes, we deliver there.</strong> {result.area.name} is on the launch map. Final delivery radius is set by Swiggy and Zomato.
                </p>
                <OrderLink channel="swiggy" placement="checker" tone="blue" size="sm" label="Order now" />
              </>
            )}
            {result.kind === 'none' && (
              <p>
                <strong>Not yet.</strong> We are in FC Road, Viman Nagar and Baner for now. Tell us where you are on{' '}
                <a className="inline-link" href={config.social.instagram} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>{' '}
                or WhatsApp. The next kitchen goes where the demand is.
              </p>
            )}
          </div>
        </form>
      </PageHero>

      <section className="areas" aria-labelledby="areas-title">
        <div className="wrap">
          <h2 id="areas-title" className="display-3">
            On the launch map
          </h2>
          <ul className="areas__grid">
            {deliveryAreas.map((a, i) => (
              <li key={a.slug} className={cn('area', `area--${i}`)} data-slap="" data-slap-rot={String([-3, 2, -2][i])}>
                <p className="area__status">
                  <span className="area__dot" aria-hidden="true" />
                  {a.status === 'live' ? 'Delivering at launch' : 'Coming soon'}
                </p>
                <h3 className="area__name">{a.name}</h3>
                <p className="area__crowd">{a.crowd}</p>
                <p className="area__near">Also covers nearby: {a.aliases.filter((x) => x !== a.name.toLowerCase()).slice(1, 4).map((x) => x.replace(/\b\w/g, (c) => c.toUpperCase())).join(', ')}</p>
                <a className="area__map" href={mapsUrl(a.mapsQuery)} target="_blank" rel="noopener noreferrer" onClick={() => track('open_location_info', { area: a.slug, placement: 'locations' })}>
                  Open in Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="areas__foot">
            <figure className="areas__photo" data-slap="" data-slap-rot="-4">
              <Picture name="pune-share" alt="Friends at a Pune night market sharing loaded fries bowls" sizes="(min-width: 1024px) 30vw, 88vw" />
            </figure>
            <div className="areas__info">
              <h2 className="display-3">Hours and ordering</h2>
              <p>Opening hours will be confirmed at launch and kept up to date on our Swiggy and Zomato listings. Delivery radius and timing are calculated by the apps when you order.</p>
              <p>Outside the map? WhatsApp us anyway. Big group orders and events can sometimes travel further.</p>
              <OrderLink channel="whatsapp" placement="locations" tone="blue" size="md" label="Ask on WhatsApp" message="Hi munchUP, do you deliver to __?" />
            </div>
          </div>
        </div>
      </section>
      <FinalCta />
    </div>
  );
}
