import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, type Transition, type Variants } from 'framer-motion';
import { Picture } from '../shared/Picture.tsx';
import { OrderLink } from '../shared/Button.tsx';
import { Steam } from '../decorative/Decor.tsx';
import { useReducedMotion } from '../../hooks/useMediaQuery.ts';
import { track } from '../../lib/analytics.ts';
import { cn } from '../../lib/cn.ts';

const STEP_MS = 2600;

const steps = [
  { title: 'Air-fry the base', body: 'Seasoned fries go into the air-fryer basket. Hot air crisps them. No deep-fryer in the line.' },
  { title: 'Pick your protein', body: 'Chicken, paneer or tofu, air-fried as well, piled on while the fries are still hot.' },
  { title: 'Add sauce and crunch', body: 'Cheese sauce or mint mayo goes on first, then chilli, onion and the crunchy bits.' },
  { title: 'Seal it, send it hot', body: 'Lid on, sticker on, out the door. The rider takes it from here.' },
];

const proteins = [
  { id: 'chicken', label: 'Chicken', image: 'b-chicken', slug: 'crispy-chicken-loaded-fries', veg: false },
  { id: 'paneer', label: 'Paneer', image: 'b-paneer', slug: 'paneer-tikka-loaded-fries', veg: true },
  { id: 'tofu', label: 'Tofu', image: 'b-tofu', slug: 'spicy-tofu-loaded-fries', veg: true },
] as const;
type ProteinId = (typeof proteins)[number]['id'];

const spring: Transition = { type: 'spring', stiffness: 300, damping: 20, mass: 0.8 };

/** Four-step "How we load it" sequence. Click a step, use arrow keys, or let it play when it scrolls into view. */
export function Assembly({ autoPlay = true }: { autoPlay?: boolean }) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(reduced ? 4 : 0);
  const [playing, setPlaying] = useState(!reduced && autoPlay);
  const [inView, setInView] = useState(false);
  const [protein, setProtein] = useState<ProteinId>('paneer');
  const root = useRef<HTMLDivElement>(null);
  const stepRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const started = useRef(false);
  const p = proteins.find((x) => x.id === protein)!;

  useEffect(() => {
    if (reduced) {
      setPlaying(false);
      setStep(4);
    }
  }, [reduced]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e && e.isIntersecting), { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Autoplay: only while on screen, never past the last step.
  useEffect(() => {
    if (!playing || !inView || step >= 4) return;
    if (!started.current) {
      started.current = true;
      track('play_how_it_works', { placement: 'auto' }, { once: true });
    }
    const t = window.setTimeout(() => setStep((s) => Math.min(4, s + 1)), step === 0 ? 500 : STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, inView, step]);

  useEffect(() => {
    if (step === 4) {
      setPlaying(false);
      track('complete_how_it_works', {}, { once: true });
    }
  }, [step]);

  const goTo = useCallback((n: number) => {
    setPlaying(false);
    setStep(Math.max(1, Math.min(4, n)));
    const stage = root.current?.querySelector('.asm__stage');
    const r = stage?.getBoundingClientRect();
    if (stage && r && r.top < 0) stage.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  }, []);

  const onStepKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = Math.max(0, Math.min(3, i + dir));
    goTo(next + 1);
    stepRefs.current[next]?.focus();
  };

  const replay = () => {
    track('play_how_it_works', { placement: 'replay' });
    if (reduced) {
      setStep(1);
      return;
    }
    setStep(0);
    started.current = true;
    setPlaying(true);
  };

  const pickProtein = (id: ProteinId) => {
    setProtein(id);
    track('select_bowl_variant', { item: id, placement: 'how-it-works' });
    if (step < 2) goTo(2);
  };

  const t = (tr: Transition): Transition => (reduced ? { duration: 0.25, ease: 'linear' } : tr);
  const v = (hidden: object, shown: object): Variants => (reduced ? { hidden: { opacity: 0 }, shown: { opacity: 1 } } : { hidden, shown });
  const at = (n: number) => (step >= n ? 'shown' : 'hidden');

  return (
    <div ref={root} className="asm">
      <div className="asm__chrome">
        <span className="asm__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="asm__chrome-title">Build your bowl</span>
        <div className="asm__controls">
          <button
            type="button"
            className="asm__ctrl"
            onClick={() => {
              if (step >= 4) return replay();
              setPlaying((x) => !x);
              if (!playing) track('play_how_it_works', { placement: 'button' });
            }}
            aria-label={playing ? 'Pause the sequence' : step >= 4 ? 'Replay the sequence' : 'Play the sequence'}
          >
            {playing ? (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
                <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M8 5l11 7-11 7z" fill="currentColor" />
              </svg>
            )}
          </button>
          <button type="button" className="asm__ctrl" onClick={replay} aria-label="Replay from the start">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path d="M4 12a8 8 0 1 0 2.4-5.7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M4 4v5h5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>

      <div className="asm__body">
        <div className="asm__stage" aria-hidden="true">
          <div className="asm__stage-dots" />
          <AnimatePresence initial={false}>
            {step === 0 && (
              <motion.p key="ready" className="asm__ready" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }} transition={t({ duration: 0.3 })}>
                Empty bowl, hot basket. Ready?
              </motion.p>
            )}
          </AnimatePresence>
          <span className="asm__shadow" />

          <motion.div className="asm__bowl" initial={false} animate={step === 4 && !reduced ? { scale: [1, 0.96, 1.03, 1] } : { scale: 1 }} transition={{ duration: 0.6, delay: 0.5 }}>
            <motion.div className="asm__layer" initial={false} variants={v({ y: '0%', opacity: 1 }, { y: '0%', opacity: 1 })} animate={at(0)} transition={t(spring)}>
              <Picture name="bowl-container" alt="" sizes="(min-width: 1024px) 34vw, 70vw" />
            </motion.div>
            <motion.div
              className="asm__layer asm__layer--mound"
              initial={false}
              variants={v({ y: '-120%', rotate: -5, opacity: 0 }, { y: '0%', rotate: 0, opacity: 1 })}
              animate={at(1)}
              transition={t({ ...spring, delay: step === 1 ? 0.3 : 0 })}
            >
              <Picture name="bowl-mound" alt="" sizes="(min-width: 1024px) 34vw, 70vw" />
            </motion.div>

            {/* Step 3: sauce ribbon and crunch, drawn in the bowl image's own coordinates. */}
            <svg className="asm__sauce" viewBox="0 0 1567 1330" preserveAspectRatio="xMidYMid meet">
              <motion.path
                d="M250 760 C 330 650, 420 820, 520 700 S 700 610, 780 720 S 960 800, 1050 660 S 1230 600, 1320 690"
                className="asm__ribbon asm__ribbon--edge"
                initial={false}
                variants={reduced ? { hidden: { opacity: 0 }, shown: { opacity: 1 } } : { hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
                animate={at(3)}
                transition={t({ duration: 0.9, ease: [0.22, 1, 0.36, 1] })}
              />
              <motion.path
                d="M250 760 C 330 650, 420 820, 520 700 S 700 610, 780 720 S 960 800, 1050 660 S 1230 600, 1320 690"
                className="asm__ribbon"
                initial={false}
                variants={reduced ? { hidden: { opacity: 0 }, shown: { opacity: 1 } } : { hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
                animate={at(3)}
                transition={t({ duration: 0.9, ease: [0.22, 1, 0.36, 1] })}
              />
              {[
                [330, 640, 'r'],
                [470, 780, 'g'],
                [640, 620, 'r'],
                [820, 790, 'g'],
                [980, 600, 'r'],
                [1150, 720, 'g'],
                [1270, 640, 'r'],
                [560, 560, 'g'],
                [1060, 820, 'r'],
              ].map(([x, y, c], i) => (
                <motion.circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={c === 'r' ? 16 : 20}
                  className={c === 'r' ? 'asm__flake asm__flake--r' : 'asm__flake asm__flake--g'}
                  initial={false}
                  variants={v({ x: -420, y: -120, opacity: 0 }, { x: 0, y: 0, opacity: 1 })}
                  animate={at(3)}
                  transition={t({ ...spring, delay: step === 3 ? 0.35 + i * 0.04 : 0 })}
                />
              ))}
            </svg>

            {/* Step 4: clear dome lid drops on a hinge, then the seal. */}
            <motion.svg
              className="asm__lid"
              viewBox="0 0 1567 1330"
              initial={false}
              variants={v({ y: '-140%', rotateX: 55, opacity: 0 }, { y: '0%', rotateX: 0, opacity: 1 })}
              animate={at(4)}
              transition={t({ ...spring, stiffness: 240 })}
            >
              <defs>
                <linearGradient id="lid-glass" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#fffdf8" stopOpacity="0.62" />
                  <stop offset="0.45" stopColor="#fffdf8" stopOpacity="0.16" />
                  <stop offset="1" stopColor="#9fc0ff" stopOpacity="0.34" />
                </linearGradient>
              </defs>
              <ellipse cx="800" cy="1010" rx="700" ry="60" fill="rgba(25,24,23,0.14)" />
              <path d="M40 955 C 30 330, 360 -70, 790 -60 C 1220 -50, 1560 250, 1545 740 Z" className="asm__dome" />
              <path d="M40 955 L 1545 740" className="asm__rim" />
              <path d="M300 560 C 330 330, 470 170, 640 110" className="asm__shine" />
              <path d="M260 700 C 262 660, 270 630, 282 600" className="asm__shine" />
            </motion.svg>
            <motion.span className="asm__seal" initial={false} variants={v({ scale: 1.8, rotate: -30, opacity: 0 }, { scale: 1, rotate: -10, opacity: 1 })} animate={at(4)} transition={t({ ...spring, delay: step === 4 ? 0.45 : 0 })}>
              Sealed
              <br />
              hot
            </motion.span>
            <div className="asm__steam-wrap">
              <Steam active={step >= 1 && step < 4} className="asm__steam" />
            </div>
          </motion.div>

          {/* Step 2: the protein you picked slaps on from the right. */}
          <motion.div className="asm__protein" initial={false} variants={v({ x: '160%', rotate: 24, opacity: 0 }, { x: '0%', rotate: 6, opacity: 1 })} animate={at(2)} transition={t(spring)}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={protein} className="asm__protein-pic" initial={reduced ? { opacity: 0 } : { scale: 0.6, rotate: -40, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={reduced ? { opacity: 0 } : { scale: 0.6, rotate: 40, opacity: 0 }} transition={t(spring)}>
                <Picture name={p.image} alt="" sizes="200px" />
              </motion.div>
            </AnimatePresence>
            <span className="asm__protein-label">{p.label}</span>
          </motion.div>
        </div>

        <div className="asm__panel">
          <ol className="asm__steps" aria-label="Steps">
            {steps.map((s, i) => {
              const n = i + 1;
              const active = step === n;
              const done = step > n;
              return (
                <li key={s.title} className={cn('asm__step', active && 'is-active', done && 'is-done')}>
                  <button
                    ref={(el) => {
                      stepRefs.current[i] = el;
                    }}
                    type="button"
                    className="asm__step-btn"
                    aria-current={active ? 'step' : undefined}
                    onClick={() => goTo(n)}
                    onKeyDown={(e) => onStepKey(e, i)}
                  >
                    <span className="asm__step-n" aria-hidden="true">
                      {n}
                    </span>
                    <span className="asm__step-title">
                      <span className="sr-only">Step {n}: </span>
                      {s.title}
                    </span>
                    <span className="asm__bar" aria-hidden="true">
                      <motion.span
                        className="asm__bar-fill"
                        initial={false}
                        animate={{ scaleX: done || active ? 1 : 0 }}
                        transition={active && playing && inView && !reduced ? { duration: STEP_MS / 1000, ease: 'linear' } : { duration: 0.3 }}
                      />
                    </span>
                  </button>
                  <p className="asm__step-body">{s.body}</p>
                  {n === 2 && (
                    <div className="asm__chips" role="group" aria-label="Pick your protein">
                      {proteins.map((x) => (
                        <button key={x.id} type="button" className={cn('chip', protein === x.id && 'is-on')} aria-pressed={protein === x.id} onClick={() => pickProtein(x.id)}>
                          <span className={cn('chip__dot', x.veg ? 'is-veg' : 'is-nonveg')} aria-hidden="true" />
                          {x.label}
                          <span className="sr-only">{x.veg ? ' (veg)' : ' (non-veg)'}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <div className={cn('asm__done', step === 4 && 'is-shown')} aria-live="polite">
            {step === 4 && (
              <>
                <p className="asm__done-text">
                  That is one {p.label.toLowerCase()} bowl, sealed. <span className="asm__note">Recipes and preparation may vary by item.</span>
                </p>
                <OrderLink channel="swiggy" placement="how-it-works" item={p.slug} tone="yellow" size="md" label={`Order a ${p.label.toLowerCase()} bowl`} />
              </>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {step > 0 ? `Step ${step} of 4: ${steps[step - 1]?.title}` : ''}
      </p>
    </div>
  );
}
