import { useRef } from 'react';
import { PageHero } from '../components/shared/PageHero.tsx';
import { Picture } from '../components/shared/Picture.tsx';
import { Rise } from '../components/shared/Rise.tsx';
import { Burst, Tape } from '../components/decorative/Decor.tsx';
import { FinalCta } from '../components/sections/HomeSections.tsx';
import { useSlap } from '../hooks/useSlap.ts';

const principles = [
  { word: 'Hungry from across the room', body: 'If a bowl does not turn heads at the next table, it does not go on the menu. Texture, sauce, steam and a bit too much of everything.' },
  { word: 'Street food, app-easy', body: 'Pune street-food energy, ordered from your phone. Prices that make sense for a Tuesday, flavours that feel like a Friday.' },
  { word: 'Posh enough to post', body: 'Good-looking, yes. Fancy, no. Nobody here is going to call it a gastronomic experience. It is fries. Very good fries.' },
];

export default function About() {
  const ref = useRef<HTMLDivElement>(null);
  useSlap(ref);
  return (
    <div ref={ref}>
      <PageHero
        tone="blue"
        kicker="About munchUP"
        lines={['Your fries', 'just got', 'promoted.']}
        lede={
          <p>
            munchUP is a delivery-first kitchen in Pune with one job: take the humble plate of fries and load it until it is a meal. Everything that can be air-fried, is.
          </p>
        }
        aside={
          <figure className="about__hero-photo">
            <Tape className="about__tape" />
            <Picture name="hero-sky" alt="A hand raising a blue munchUP bowl of loaded fries against a bright blue Pune sky" sizes="(min-width: 1024px) 30vw, 80vw" eager />
          </figure>
        }
      />
      <section className="manifesto" aria-labelledby="manifesto-title">
        <div className="wrap manifesto__grid">
          <div className="manifesto__lead">
            <Rise id="manifesto-title" className="display-2" lines={['Less oil.', 'Zero boring.']} />
            <p className="manifesto__p">
              Most loaded fries are deep-fried and then buried. We wanted the same full-on bowl without the grease slick at the bottom, so the fries, the chicken, the paneer and the tofu all go through the air-fryer before anything else touches them.
            </p>
            <p className="manifesto__p">
              We started with three neighbourhoods, FC Road, Viman Nagar and Baner, because that is where the late lectures, long shifts and post-gym cravings are. More of Pune when the kitchen is ready.
            </p>
          </div>
          <ul className="principles">
            {principles.map((p, i) => (
              <li key={p.word} className="principle" data-slap="" data-slap-rot={String([-3, 2, -2][i])}>
                <h3 className="principle__word">{p.word}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="about-moods" aria-label="munchUP in Pune">
        <div className="wrap about-moods__grid">
          <figure className="about-moods__photo" data-slap="" data-slap-rot="-5">
            <Tape className="about__tape" />
            <Picture name="portrait" alt="A man in a cap taking a bite of loaded fries at a cafe table in Pune" sizes="(min-width: 1024px) 26vw, 70vw" />
          </figure>
          <div className="about-moods__copy">
            <p className="about-moods__quote">Crispy outside. Main‑character energy inside.</p>
            <p>That is the bar for every bowl. Whether you are a student splitting one between three, or someone who just finished leg day and wants protein on their fries.</p>
          </div>
          <Burst className="about-moods__burst" tone="red">
            Made in
            <br />
            Pune
          </Burst>
        </div>
      </section>
      <FinalCta />
    </div>
  );
}
