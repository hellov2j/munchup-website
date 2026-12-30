import { Picture } from '../components/shared/Picture.tsx';
import { ButtonLink } from '../components/shared/Button.tsx';
import { Link } from '../app/router.tsx';
import { Splat } from '../components/decorative/Decor.tsx';

export default function NotFound() {
  return (
    <section className="nf" aria-labelledby="nf-title">
      <div className="wrap nf__grid">
        <div className="nf__copy">
          <p className="nf__code" aria-hidden="true">
            404
          </p>
          <h1 id="nf-title" className="nf__title" tabIndex={-1}>
            This bowl went missing.
          </h1>
          <p className="nf__lede">The page you wanted is not here. The fries, thankfully, still are.</p>
          <div className="nf__ctas">
            <ButtonLink to="/menu" tone="yellow" size="lg" arrow>
              See the menu
            </ButtonLink>
            <ButtonLink to="/" tone="cream" size="lg">
              Back home
            </ButtonLink>
          </div>
          <p className="nf__small">
            Looking for delivery areas? <Link to="/locations" className="inline-link inline-link--light">Check your area</Link>.
          </p>
        </div>
        <div className="nf__media" aria-hidden="true">
          <Picture name="bowl-container" alt="" sizes="(min-width: 1024px) 36vw, 80vw" />
          <Splat className="nf__splat" label="Empty?!" tone="red" variant={2} />
        </div>
      </div>
    </section>
  );
}
