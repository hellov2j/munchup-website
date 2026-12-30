import { Link } from '../../app/router.tsx';
import { useConfig } from '../../app/providers.tsx';
import { Wordmark } from '../shared/Wordmark.tsx';
import { navItems } from './Header.tsx';
import { track } from '../../lib/analytics.ts';
import { TornEdge } from '../decorative/Decor.tsx';

export function Footer() {
  const { orderUrl, config } = useConfig();
  const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
  return (
    <footer className="footer">
      <TornEdge position="top" fill="var(--munch-ink)" variant={1} />
      <div className="footer__inner wrap">
        <div className="footer__brand">
          <Link to="/" className="footer__mark" aria-label="munchUP home">
            <Wordmark decorative />
          </Link>
          <p className="footer__tagline">made for your cravings</p>
        </div>
        <div className="footer__cols">
          <nav aria-label="Footer: explore" className="footer__col">
            <h2 className="footer__h">Explore</h2>
            <ul>
              {navItems.map((n) => (
                <li key={n.to}>
                  <Link to={n.to}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="footer__col">
            <h2 className="footer__h">Order</h2>
            <ul>
              <li>
                <a href={orderUrl('swiggy', 'footer')} {...ext} onClick={() => track('click_order_swiggy', { placement: 'footer' })}>
                  Swiggy<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={orderUrl('zomato', 'footer')} {...ext} onClick={() => track('click_order_zomato', { placement: 'footer' })}>
                  Zomato<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={orderUrl('whatsapp', 'footer')} {...ext} onClick={() => track('click_whatsapp', { placement: 'footer' })}>
                  WhatsApp<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </div>
          <div className="footer__col">
            <h2 className="footer__h">Say hi</h2>
            <ul>
              <li>
                <a href={config.social.instagram} {...ext}>
                  Instagram<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <a href={config.social.googleMaps} {...ext}>
                  Google Maps<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
              <li>
                <Link to="/contact">Contact and collabs</Link>
              </li>
            </ul>
          </div>
          <div className="footer__col">
            <h2 className="footer__h">Small print</h2>
            <ul>
              <li>
                <Link to="/terms">Terms</Link>
              </li>
              <li>
                <Link to="/privacy">Privacy</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer__base">
          <p>© {new Date().getFullYear()} munchUP, Pune. Air-fried in small batches. Recipes and preparation may vary by item.</p>
          <p>Prices, offers and delivery times live on Swiggy and Zomato.</p>
        </div>
      </div>
    </footer>
  );
}
