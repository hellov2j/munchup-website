import { useRef, useState, type FormEvent } from 'react';
import { PageHero } from '../components/shared/PageHero.tsx';
import { Picture } from '../components/shared/Picture.tsx';
import { Tape } from '../components/decorative/Decor.tsx';
import { OrderLink, Button } from '../components/shared/Button.tsx';
import { Link } from '../app/router.tsx';
import { useConfig } from '../app/providers.tsx';
import { submitLead } from '../lib/api.ts';
import { track } from '../lib/analytics.ts';
import { cn } from '../lib/cn.ts';

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'ok' } | { kind: 'error'; message: string };

export default function Contact() {
  const { config } = useConfig();
  const renderedAt = useRef(Date.now());
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = String(f.get('name') ?? '').trim();
    const phone = String(f.get('phone') ?? '').trim();
    const email = String(f.get('email') ?? '').trim();
    const consent = f.get('consent') === 'on';
    const errs: Record<string, string> = {};
    if (name.length < 2) errs.name = 'Tell us what to call you.';
    if (!/^\+?[0-9][0-9\s-]{8,16}$/.test(phone)) errs.phone = 'Add a phone number we can WhatsApp, like +91 98765 43210.';
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'That email looks off.';
    if (!consent) errs.consent = 'We need your OK to store these details.';
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = e.currentTarget.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`);
      first?.focus();
      return;
    }
    setStatus({ kind: 'sending' });
    const r = await submitLead({
      name,
      phone,
      email: email || null,
      interest: (String(f.get('interest')) as 'catering' | 'collab' | 'launch' | 'general') ?? 'general',
      message: String(f.get('message') ?? '').trim() || undefined,
      consent: true,
      company: String(f.get('company') ?? ''),
      renderedAt: renderedAt.current,
    });
    if (r.ok) {
      setStatus({ kind: 'ok' });
      track('submit_contact_form');
    } else setStatus({ kind: 'error', message: r.error ?? 'Something went wrong.' });
  };

  return (
    <>
      <PageHero
        tone="red"
        kicker="Contact"
        lines={['Say hi.', 'Or say hungry.']}
        lede={<p>Orders go fastest on Swiggy, Zomato or WhatsApp. For catering, collabs and everything else, use the form.</p>}
        aside={
          <figure className="contact__hero-photo">
            <Tape className="about__tape" />
            <Picture name="pune-social" eager alt="Friends sharing a big blue munchUP bowl at a street-side table in Pune" sizes="(min-width: 1024px) 30vw, 80vw" />
          </figure>
        }
      >
        <div className="contact__quick">
          <OrderLink channel="whatsapp" placement="contact" tone="yellow" size="lg" label="WhatsApp us" />
          <a className="btn btn--cream btn--lg" href={config.social.instagram} target="_blank" rel="noopener noreferrer">
            <span className="btn__face">
              <span className="btn__label">
                Instagram<span className="sr-only"> (opens in a new tab)</span>
              </span>
            </span>
          </a>
        </div>
      </PageHero>
      <section className="contact" aria-labelledby="form-title">
        <div className="wrap contact__grid">
          <div className="contact__intro">
            <h2 id="form-title" className="display-3">
              Catering, collabs, launch news
            </h2>
            <p>Office lunch for forty? College fest stall? A creator who wants to review the tofu bowl? Tell us a bit and we will WhatsApp you back.</p>
            <p className="contact__privacy">
              We only use these details to reply to you. Nothing goes to analytics, and you can ask us to delete them any time. Read the <Link to="/privacy" className="inline-link">privacy notice</Link>.
            </p>
          </div>
          {status.kind === 'ok' ? (
            <div className="contact__done" role="status">
              <p className="display-3">Got it.</p>
              <p>We will reply on WhatsApp soon. If it is about an order happening today, message us directly instead.</p>
            </div>
          ) : (
            <form className="form" onSubmit={onSubmit} noValidate>
              <div className={cn('field', errors.name && 'has-error')}>
                <label htmlFor="f-name">Name</label>
                <input id="f-name" name="name" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined} />
                {errors.name && (
                  <p id="e-name" className="field__error">
                    {errors.name}
                  </p>
                )}
              </div>
              <div className={cn('field', errors.phone && 'has-error')}>
                <label htmlFor="f-phone">Phone (WhatsApp)</label>
                <input id="f-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'e-phone' : undefined} />
                {errors.phone && (
                  <p id="e-phone" className="field__error">
                    {errors.phone}
                  </p>
                )}
              </div>
              <div className={cn('field', errors.email && 'has-error')}>
                <label htmlFor="f-email">
                  Email <span className="field__opt">(optional)</span>
                </label>
                <input id="f-email" name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? 'e-email' : undefined} />
                {errors.email && (
                  <p id="e-email" className="field__error">
                    {errors.email}
                  </p>
                )}
              </div>
              <div className="field">
                <label htmlFor="f-interest">What is it about?</label>
                <select id="f-interest" name="interest" defaultValue="catering">
                  <option value="catering">Catering or a big group order</option>
                  <option value="collab">Collab or creator</option>
                  <option value="launch">Tell me when you launch near me</option>
                  <option value="general">Something else</option>
                </select>
              </div>
              <div className="field field--wide">
                <label htmlFor="f-message">
                  Details <span className="field__opt">(optional)</span>
                </label>
                <textarea id="f-message" name="message" rows={4} maxLength={600} />
              </div>
              <div className="field field--hp" aria-hidden="true">
                <label htmlFor="f-company">Company</label>
                <input id="f-company" name="company" tabIndex={-1} autoComplete="off" />
              </div>
              <div className={cn('field field--wide field--check', errors.consent && 'has-error')}>
                <input id="f-consent" name="consent" type="checkbox" aria-invalid={!!errors.consent} aria-describedby={errors.consent ? 'e-consent' : undefined} />
                <label htmlFor="f-consent">You can store these details to reply to me.</label>
                {errors.consent && (
                  <p id="e-consent" className="field__error">
                    {errors.consent}
                  </p>
                )}
              </div>
              <div className="form__foot">
                <Button type="submit" tone="blue" size="lg" arrow disabled={status.kind === 'sending'}>
                  {status.kind === 'sending' ? 'Sending' : 'Send it'}
                </Button>
                {status.kind === 'error' && (
                  <p className="field__error" role="alert">
                    {status.message}
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </section>
    </>
  );
}
