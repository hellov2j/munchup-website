import { useRef } from 'react';
import { PageHero } from '../components/shared/PageHero.tsx';
import { Assembly } from '../components/how-it-works/Assembly.tsx';
import { Picture } from '../components/shared/Picture.tsx';
import { Rise } from '../components/shared/Rise.tsx';
import { Splat, Tape } from '../components/decorative/Decor.tsx';
import { FinalCta } from '../components/sections/HomeSections.tsx';
import { useSlap } from '../hooks/useSlap.ts';

const points = [
  { title: 'Hot air does the crisping', body: 'The air-fryer moves very hot air around the basket, so the outside of each fry goes golden and crunchy without sitting in a vat of oil.' },
  { title: 'Every protein takes the same route', body: 'Chicken, paneer and tofu go through the air-fryer too, which is why the whole bowl stays crisp under the toppings.' },
  { title: 'Sauce goes on last', body: 'Cheese sauce, mint mayo and glazes are added after frying, just before the lid goes on, so the fries stay crunchy on the ride over.' },
];

export default function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  useSlap(ref);
  return (
    <div ref={ref}>
      <PageHero
        tone="red"
        kicker="How it works"
        lines={['How we', 'load it.']}
        lede={<p>From the air-fryer basket to a sealed bowl at your door, in four steps.</p>}
        aside={
          <figure className="how__hero-photo">
            <Tape className="about__tape" />
            <Picture name="hero-wide" eager alt="A blue bowl overflowing with loaded fries, wedges flying out of it, on blue, yellow and red paper shapes" sizes="(min-width: 1024px) 40vw, 90vw" />
          </figure>
        }
        edge="var(--munch-red)"
      />
      <section className="how how--page" aria-label="Build your bowl">
        <div className="wrap">
          <Assembly />
        </div>
      </section>
      <section className="airfry" aria-labelledby="airfry-title">
        <div className="wrap airfry__grid">
          <div className="airfry__copy">
            <Rise id="airfry-title" className="display-2" lines={['What air-fried', 'means here.']} />
            <ol className="airfry__list">
              {points.map((p) => (
                <li key={p.title} data-slap="" data-slap-rot="0">
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                </li>
              ))}
            </ol>
            <p className="airfry__note">Recipes and preparation may vary by item. Ask us on WhatsApp if you want the details for a specific bowl.</p>
          </div>
          <div className="airfry__media">
            <figure className="airfry__photo" data-slap="" data-slap-rot="-4">
              <Tape className="airfry__tape" />
              <Picture name="airfry-closeup" alt="Seasoned fries being lifted out of an air-fryer basket with tongs" sizes="(min-width: 1024px) 34vw, 88vw" />
            </figure>
            <figure className="airfry__poster" data-slap="" data-slap-rot="6">
              <Tape className="airfry__tape" />
              <Picture name="portrait" alt="A man in glasses and a cap enjoying a forkful of loaded fries, under the line Air-fried fries, full-on cravings" sizes="(min-width: 1024px) 20vw, 52vw" />
            </figure>
            <Splat className="airfry__splat" label="Crispy" tone="red" variant={1} />
          </div>
        </div>
      </section>
      <FinalCta />
    </div>
  );
}
