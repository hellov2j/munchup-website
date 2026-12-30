import { useRef } from 'react';
import { menu, featuredSlugs, findMenuItem, deliveryAreas, mapsUrl } from '@munchup/content';
import { Link } from '../../app/router.tsx';
import { useConfig } from '../../app/providers.tsx';
import { MenuRail } from '../menu/MenuRail.tsx';
import { Picture } from '../shared/Picture.tsx';
import { ButtonLink, OrderLink } from '../shared/Button.tsx';
import { VegMark } from '../shared/Marks.tsx';
import { Rise } from '../shared/Rise.tsx';
import { Assembly } from '../how-it-works/Assembly.tsx';
import { Burst, Stamp, Tape, TornEdge, DoodleArrow } from '../decorative/Decor.tsx';
import { useSlap } from '../../hooks/useSlap.ts';
import { track } from '../../lib/analytics.ts';

export function MenuPreview() {
  const ref = useRef<HTMLElement>(null);
  useSlap(ref);
  // The story already shows the three hero bowls; the preview is the whole wall, starting with the favourites.
  const items = [...featuredSlugs.map((s) => findMenuItem(s)!), ...menu.filter((m) => !(featuredSlugs as readonly string[]).includes(m.slug))];
  return (
    <section ref={ref} className="mpreview" aria-labelledby="mpreview-title">
      <div className="wrap">
        <div className="mpreview__head">
          <Rise id="mpreview-title" className="display-2" lines={['Meet your', 'new obsession.']} />
          <div className="mpreview__aside">
            <p>Five bowls, one air-fried base, a lot of sauce. Swipe the wall and start with the one your gut already picked.</p>
            <Link to="/menu" className="inline-link inline-link--strong">
              Full menu and filters
            </Link>
          </div>
        </div>
        <MenuRail items={items} placement="home-menu" label="All bowls" scroll />
      </div>
    </section>
  );
}

export function PickYourSide() {
  const ref = useRef<HTMLElement>(null);
  useSlap(ref);
  const veg = menu.filter((i) => i.category === 'veg' || i.category === 'vegan');
  const nonveg = menu.filter((i) => i.category === 'nonveg');
  return (
    <section ref={ref} className="sides" aria-labelledby="sides-title">
      <h2 id="sides-title" className="sr-only">
        Veg or non-veg: pick your side
      </h2>
      <div className="sides__half sides__half--veg">
        <div className="sides__inner">
          <p className="sides__kicker">
            <VegMark category="veg" showLabel={false} /> Team green dot
          </p>
          <p className="sides__big" aria-hidden="true">
            Veg
          </p>
          <ul className="sides__list">
            {veg.map((i) => (
              <li key={i.slug}>
                <Link to={`/menu/${i.slug}`} className="sides__link" onClick={() => track('click_menu_item', { placement: 'sides', item: i.slug })}>
                  {i.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/menu?filter=veg" className="sides__more" onClick={() => track('select_veg_filter', { placement: 'sides' })}>
            All veg bowls
          </Link>
        </div>
      </div>
      <div className="sides__poster-row">
      <figure className="sides__poster" data-slap="" data-slap-rot="-8">
        <Tape className="sides__tape sides__tape--a" />
        <Tape className="sides__tape sides__tape--b" />
        <Picture name="poster" alt="munchUP campaign poster: a bowl of loaded fries with a cheese pull, headed Made for your cravings" sizes="(min-width: 1024px) 26vw, 72vw" />
      </figure>
      </div>
      <div className="sides__half sides__half--nonveg">
        <div className="sides__inner">
          <p className="sides__kicker">
            <VegMark category="nonveg" showLabel={false} /> Team brown triangle
          </p>
          <p className="sides__big" aria-hidden="true">
            Non-veg
          </p>
          <ul className="sides__list">
            {nonveg.map((i) => (
              <li key={i.slug}>
                <Link to={`/menu/${i.slug}`} className="sides__link" onClick={() => track('click_menu_item', { placement: 'sides', item: i.slug })}>
                  {i.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/menu?filter=nonveg" className="sides__more" onClick={() => track('select_nonveg_filter', { placement: 'sides' })}>
            All non-veg bowls
          </Link>
        </div>
      </div>
      <p className="sides__note">Veg and non-veg bowls are prepped on separate trays, tongs and baskets.</p>
    </section>
  );
}

export function HowSection() {
  const ref = useRef<HTMLElement>(null);
  useSlap(ref);
  return (
    <section ref={ref} className="how" aria-labelledby="how-title">
      <TornEdge position="top" fill="var(--munch-red)" />
      <div className="wrap">
        <div className="how__head">
          <Rise id="how-title" className="display-2 how__title" lines={['How we', 'load it.']} />
          <p className="how__lede">Four steps from the basket to your door. Tap any step, or let it play.</p>
        </div>
        <Assembly />
      </div>
    </section>
  );
}

export function PuneLoading() {
  const ref = useRef<HTMLElement>(null);
  useSlap(ref);
  const { config } = useConfig();
  return (
    <section ref={ref} className="pune" aria-labelledby="pune-title">
      <TornEdge position="top" fill="var(--munch-ink)" variant={1} />
      <div className="wrap pune__grid">
        <div className="pune__photos">
          <figure className="pune__photo pune__photo--a" data-slap="" data-slap-rot="-10">
            <Tape className="pune__tape" />
            <Picture name="pune-share" alt="Four friends at a night market in Pune reaching into yellow munchUP bowls" sizes="(min-width: 1024px) 26vw, 62vw" />
          </figure>
          <figure className="pune__photo pune__photo--b" data-slap="" data-slap-rot="8" data-slap-delay="0.12">
            <Tape className="pune__tape" />
            <Picture name="pune-social" alt="Friends sharing a big blue munchUP bowl at a street-side table in Pune" sizes="(min-width: 1024px) 22vw, 52vw" />
          </figure>
          <Burst className="pune__burst" tone="yellow" style={{}}>
            Fries fix
            <br />
            everything
          </Burst>
        </div>
        <div className="pune__copy">
          <Rise id="pune-title" className="display-2 pune__title" lines={['Pune is', 'loading…']} />
          <p className="pune__lede">We are starting where the cravings are loudest. If you are in one of these three, your bowl is a couple of taps away.</p>
          <ul className="pune__areas">
            {deliveryAreas.map((a, i) => (
              <li key={a.slug} className="pune__area" data-slap="" data-slap-rot="0" data-slap-delay={String(i * 0.08)}>
                <div>
                  <h3 className="pune__area-name">{a.name}</h3>
                  <p className="pune__area-crowd">{a.crowd}</p>
                </div>
                <a className="pune__area-map" href={mapsUrl(a.mapsQuery)} target="_blank" rel="noopener noreferrer" onClick={() => track('open_location_info', { area: a.slug, placement: 'home' })}>
                  Map<span className="sr-only"> of {a.name} (opens in a new tab)</span>
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
          <div className="pune__foot">
            <Link to="/locations" className="inline-link inline-link--light">
              Not on the list? Check your area
            </Link>
            <a className="pune__tag" href={config.social.instagram} target="_blank" rel="noopener noreferrer">
              <span>Got a bowl? Tag us on Instagram</span>
              <span className="sr-only"> (opens in a new tab)</span>
              <DoodleArrow className="pune__tag-arrow" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function GroupOrder() {
  const ref = useRef<HTMLElement>(null);
  useSlap(ref);
  return (
    <section ref={ref} className="group" aria-labelledby="group-title">
      <TornEdge position="top" fill="var(--munch-yellow)" variant={1} />
      <div className="wrap group__grid">
        <figure className="group__photo" data-slap="" data-slap-rot="4">
          <Tape className="group__tape" />
          <Picture name="group-moods" alt="A table of yellow munchUP bowls with dips and drinks, under a munchUP Moods sign" sizes="(min-width: 1024px) 34vw, 86vw" />
        </figure>
        <div className="group__copy">
          <Rise id="group-title" className="display-2" lines={['Ordering for', 'the whole gang?']} />
          <p className="group__lede">
            Message us the headcount and your area. We will suggest a mix of bowls that keeps the veg and non-veg crowd happy, plus enough dips to avoid a fight.
          </p>
          <div className="group__ctas">
            <OrderLink channel="whatsapp" placement="group" tone="blue" size="lg" label="Plan it on WhatsApp" message="Hi munchUP, I am ordering for a group. Headcount: __, area: __." />
            <ButtonLink to="/menu/loaded-fries-combo" tone="cream" size="lg" arrow>
              See the combo
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  const ref = useRef<HTMLElement>(null);
  useSlap(ref);
  return (
    <section ref={ref} className="final" aria-labelledby="final-title" data-order-end="">
      <TornEdge position="top" fill="var(--munch-blue)" />
      <div className="final__halftone" aria-hidden="true" />
      <div className="wrap final__inner">
        <Rise id="final-title" className="final__title" lines={['You bring the craving.', "We'll bring the bowl."]} lineClassNames={[undefined, 'final__yellow']} />
        <div className="final__ctas">
          <OrderLink channel="swiggy" placement="final" tone="yellow" size="lg" label="Order now on Swiggy" />
          <OrderLink channel="zomato" placement="final" tone="cream" size="lg" label="Zomato" />
          <OrderLink channel="whatsapp" placement="final" tone="ink" size="lg" label="WhatsApp" />
        </div>
        <Stamp className="final__stamp" tone="yellow" label="PUNE" ring="LOAD UP • FC ROAD • VIMAN NAGAR • BANER • " />
      </div>
    </section>
  );
}
