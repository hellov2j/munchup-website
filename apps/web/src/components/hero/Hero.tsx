import { useRef, type CSSProperties } from 'react';
import { Picture } from '../shared/Picture.tsx';
import { OrderLink } from '../shared/Button.tsx';
import { Steam, Stamp, Ticker, DoodleArrow, TornEdge } from '../decorative/Decor.tsx';
import { useGsap } from '../../hooks/useGsap.ts';
import { gsap, MOTION_OK } from '../../lib/motion.ts';
import { deliveryAreas } from '@munchup/content';

export function Hero() {
  const ref = useRef<HTMLElement>(null);

  useGsap(ref, () => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // The entrance itself is CSS (see .intro in globals.css) so it plays from the server-rendered first paint.
      // Bowl drifts up a touch as the hero scrolls away.
      gsap.to('.hero__bowl-wrap', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 0.6 } });
      gsap.to('.hero__title', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: 0.6 } });
    });
  });

  return (
    <section ref={ref} className="hero" aria-labelledby="hero-title">
      <div className="hero__halftone" aria-hidden="true" />
      <div className="hero__inner wrap">
        <div className="hero__copy">
          <h1 id="hero-title" className="hero__title">
            <span className="hero__line">
              <span className="hero__line-inner intro intro--rise">Air-fried.</span>
            </span>
            <span className="hero__line hero__line--yellow">
              <span className="hero__line-inner intro intro--rise" style={{ "--d": "80ms" } as CSSProperties}>Full-on.</span>
            </span>
            <span className="hero__line">
              <span className="hero__line-inner intro intro--rise" style={{ "--d": "160ms" } as CSSProperties}>Cravings.</span>
            </span>
          </h1>
          <p className="hero__sub">
            Loaded fries bowls for Pune. <strong>Less oil. More crunch. Zero boring.</strong>
          </p>
          <div className="hero__ctas">
            <OrderLink channel="swiggy" placement="hero" tone="yellow" size="lg" />
            <OrderLink channel="zomato" placement="hero" tone="cream" size="lg" />
          </div>
          <p className="hero__areas">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M12 22s7-6.4 7-12a7 7 0 1 0-14 0c0 5.6 7 12 7 12z" fill="currentColor" />
              <circle cx="12" cy="10" r="2.6" fill="var(--munch-blue)" />
            </svg>
            Now delivering in {deliveryAreas.map((a) => a.name).join(' · ')}
          </p>
        </div>
        <div className="hero__bowl-wrap">
          <div className="hero__bowl intro intro--bowl">
            <Steam className="hero__steam" />
            <Picture name="bowl-hand" eager alt="A hand holding a blue munchUP bowl piled high with air-fried fries, chicken, paneer and cheese sauce" sizes="(min-width: 1024px) 40vw, 86vw" />
          </div>
          <Stamp className="hero__stamp intro intro--slap" />
          <p className="hero__note intro intro--fade" aria-hidden="true">
            made for
            <br />
            your cravings
            <DoodleArrow className="hero__note-arrow" />
          </p>
        </div>
      </div>
      <div className="hero__ticker">
        <TornEdge position="top" fill="var(--munch-yellow)" />
        <Ticker items={['Pune, load up', 'Paneer', 'Chicken', 'Tofu', 'Air-fried', 'Pune, load up', 'Less oil', 'Zero boring']} />
      </div>
    </section>
  );
}
