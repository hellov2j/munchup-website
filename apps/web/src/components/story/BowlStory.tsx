import { useRef } from 'react';
import { Picture } from '../shared/Picture.tsx';
import { Steam, Splat, Tape } from '../decorative/Decor.tsx';
import { Link } from '../../app/router.tsx';
import { useGsap } from '../../hooks/useGsap.ts';
import { gsap, MOTION_OK, STAGE_MQ } from '../../lib/motion.ts';
import { track } from '../../lib/analytics.ts';
import { findMenuItem } from '@munchup/content';

const lineup = [
  { slug: 'paneer-tikka-loaded-fries', image: 'b-paneer', rot: -6 },
  { slug: 'crispy-chicken-loaded-fries', image: 'b-chicken', rot: 3 },
  { slug: 'spicy-tofu-loaded-fries', image: 'b-tofu', rot: 7 },
] as const;

const facts = [
  { n: '4', text: 'things we air-fry: fries, chicken, paneer and tofu' },
  { n: '3', text: 'proteins to pick from, two of them veg' },
  { n: '3', text: 'Pune neighbourhoods on the launch map' },
];

/**
 * The signature scene. Desktop: one pinned, scrubbed timeline (CRUNCH → LOAD UP → THE LINE-UP).
 * Phone, short screens and reduced motion: the same content as a stacked poster sequence.
 */
export function BowlStory() {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, () => {
    const mm = gsap.matchMedia();
    const vw = (n: number) => () => (window.innerWidth * n) / 100;
    const vh = (n: number) => () => (window.innerHeight * n) / 100;

    mm.add(STAGE_MQ, () => {
      const q = gsap.utils.selector(ref.current);
      const bowl = q('.story__bowl-anim');
      const facts = q('.story__fact');
      const splats = q('.story__splat');
      const items = q('.story__lineup-item');
      let half = false;

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: ref.current,
          // The stage is position: sticky in CSS, so the browser pins it natively (no layout shift, no jitter).
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.7,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (!half && self.progress > 0.5) {
              half = true;
              track('scroll_hero_story_50', {}, { once: true });
            }
          },
        },
      });

      // Act 1: CRUNCH. Bowl steps right, word lifts faster, copy and facts arrive.
      tl.fromTo(bowl, { scale: 1, x: 0, y: 0 }, { scale: 0.62, x: vw(5), duration: 2 }, 0)
        .fromTo('.story__word--a > span', { y: 0, autoAlpha: 1 }, { y: vh(-40), duration: 1.4 }, 0)
        .fromTo('.story__copy-in', { x: -60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.9, ease: 'power2.out' }, 1.15)
      // Staggered entrances are written out per element so every from-state renders immediately (reversible scrub).
      facts.forEach((f, i) => tl.fromTo(f, { x: 60, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.9, ease: 'power2.out' }, 1.2 + i * 0.2));
      tl
        // Act 2: LOAD UP on yellow, the air-fryer shot and the splats.
        .to('.story__copy-in', { x: -30, autoAlpha: 0, duration: 0.6 }, 3)
        .to(facts, { x: 30, autoAlpha: 0, duration: 0.6, stagger: 0.05 }, 3)
        .to('.story__word--a > span', { y: vh(-80), autoAlpha: 0, duration: 1 }, 3)
        .fromTo('.story__bg', { opacity: 0 }, { opacity: 1, duration: 1 }, 3)
        .fromTo('.story__word--b > span', { y: vh(40), autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2 }, 3.4)
        .to(bowl, { scale: 0.6, x: 0, y: vh(14), duration: 1.4 }, 3)
        .fromTo('.story__media', { x: vw(-30), y: vh(20), rotation: -14, autoAlpha: 0 }, { x: 0, y: 0, rotation: -5, autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, 4.6)
        // Act 3: bowl rises out, the line-up assembles.
        .to(bowl, { y: vh(-95), scale: 0.6, duration: 1.4, ease: 'power1.in' }, 7)
        .to('.story__media', { y: vh(60), rotation: -12, autoAlpha: 0, duration: 1, ease: 'power1.in' }, 7)
        .to(splats, { scale: 0.1, duration: 0.45, ease: 'back.in(1.6)', stagger: 0.05 }, 7)
        .to(splats, { autoAlpha: 0, duration: 0.04 }, 7.55)
        .to('.story__word--b > span', { y: vh(-30), autoAlpha: 0, duration: 1 }, 7.2)
        .to('.story__bg', { opacity: 0, duration: 1 }, 7.4)
        .fromTo('.story__word--c > span', { y: vh(30), autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1 }, 7.6)
        .fromTo('.story__lineup-cta', { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5 }, 8.9)
        .to({}, { duration: 0.8 }, 9.4);
      splats.forEach((sp, i) => {
        const at = 4.8 + i * 0.18;
        tl.fromTo(sp, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, at);
        tl.fromTo(sp, { scale: 0.2, rotation: -24 }, { scale: 1, rotation: [-8, 6, -4][i] ?? 0, duration: 0.45, ease: 'back.out(2.2)' }, at);
      });
      items.forEach((it, i) =>
        tl.fromTo(
          it,
          { y: vh(40), scale: 0.5, rotation: [-30, 20, -10][i] ?? 0, autoAlpha: 0 },
          { y: 0, scale: 1, rotation: lineup[i]?.rot ?? 0, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.4)' },
          7.8 + i * 0.15,
        ),
      );
    });

    // Stacked version keeps a little life: bowl parallax and stickers slapping on as they enter.
    mm.add(`(max-width: 1023px) and ${MOTION_OK}, (max-height: 619px) and ${MOTION_OK}`, () => {
      gsap.fromTo('.story__bowl-anim', { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: '.story__bowl', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      gsap.fromTo('.story__word--a > span', { xPercent: 6 }, { xPercent: -10, ease: 'none', scrollTrigger: { trigger: '.story__word--a', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
      gsap.utils.toArray<HTMLElement>('.story__splat').forEach((s, i) => {
        gsap.from(s, { scale: 0.4, rotation: -24, opacity: 0, duration: 0.6, delay: i * 0.08, ease: 'back.out(2.2)', scrollTrigger: { trigger: s, start: 'top 90%', once: true } });
      });
      gsap.from('.story__lineup-item', { y: 50, opacity: 0, rotation: -8, duration: 0.7, stagger: 0.1, ease: 'back.out(1.4)', scrollTrigger: { trigger: '.story__lineup', start: 'top 90%', once: true } });
    });
  });

  return (
    <section ref={ref} className="story" aria-labelledby="story-title">
      <div className="story__stage">
        <div className="story__bg" aria-hidden="true" />
        <div className="story__act story__act--1">
        <p className="story__word story__word--a" aria-hidden="true">
          <span>Crunch</span>
        </p>

        <div className="story__bowl">
          <div className="story__bowl-anim">
          <Steam className="story__steam" />
          <Picture name="bowl-loaded" alt="A blue bowl overflowing with air-fried potato wedges, grilled chicken, paneer, cheese sauce and herbs" sizes="(min-width: 1024px) 52vw, 92vw" />
          </div>
        </div>

        <div className="story__copy">
          <div className="story__copy-in">
          <h2 id="story-title" className="story__h">
            Less oil.
            <br />
            More crunch.
          </h2>
          <p>
            We air-fry the fries, the chicken, the paneer and the tofu. Hot air does the crisping, so the bowl stays loud and the oil stays low.
          </p>
          </div>
        </div>

        <ul className="story__facts" aria-label="munchUP in numbers">
          {facts.map((f) => (
            <li key={f.text} className="story__fact">
              <span className="story__fact-n">{f.n}</span>
              <span className="story__fact-t">{f.text}</span>
            </li>
          ))}
        </ul>

        </div>
        <div className="story__act story__act--2">
        <h2 className="story__word story__word--b">
          <span>Load up</span>
        </h2>

        <figure className="story__media">
          <Tape className="story__tape" />
          <Picture name="airfry-closeup" alt="Seasoned fries lifted out of an air-fryer basket with tongs, steam rising off them" sizes="(min-width: 1024px) 22vw, 80vw" />
          <figcaption>Hot air, not a vat of oil. Every batch goes through the basket.</figcaption>
        </figure>

        <div className="story__splats">
          <Splat className="story__splat story__splat--1" label="Crispy" tone="red" variant={0} />
          <Splat className="story__splat story__splat--2" label="Cheesy" tone="orange" variant={1} />
          <Splat className="story__splat story__splat--3" label="Full-on" tone="ink" variant={2} />
        </div>

        </div>
        <div className="story__act story__act--3">
        <h2 className="story__word story__word--c">
          <span>The line-up</span>
        </h2>
        <ul className="story__lineup">
          {lineup.map((l) => {
            const item = findMenuItem(l.slug)!;
            return (
              <li key={l.slug} className="story__lineup-item">
                <Link to={`/menu/${l.slug}`} className="story__lineup-link" onClick={() => track('click_menu_item', { placement: 'story', item: l.slug })}>
                  <Picture name={l.image} alt={item.imageAlt} sizes="(min-width: 1024px) 22vw, 30vw" />
                  <span className="story__lineup-name">{item.shortName}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link to="/menu" className="story__lineup-cta inline-link inline-link--strong">
          See the full menu
        </Link>
        </div>
      </div>
    </section>
  );
}
