import { PageHero } from '../components/shared/PageHero.tsx';
import { Link } from '../app/router.tsx';

const updated = '22 October 2026';

export function Terms() {
  return (
    <>
      <PageHero tone="cream" kicker="Small print" lines={['Terms.']} lede={<p>Last updated {updated}.</p>} />
      <article className="legal wrap" aria-label="Terms of use">
        <h2>Using this website</h2>
        <p>This website tells you about munchUP, our menu and where we deliver. It does not take orders or payments. When you tap an order button you leave this site for Swiggy, Zomato or WhatsApp, and their own terms apply to the order.</p>
        <h2>Menu, prices and availability</h2>
        <p>We keep the menu here as accurate as we can, but recipes, ingredients, portion sizes and availability can change. The listing on the delivery app at the time you order is what counts, including the price.</p>
        <h2>Food, allergens and dietary claims</h2>
        <p>Our fries, chicken, paneer and tofu are prepared in an air-fryer. Recipes and preparation may vary by item. Veg and non-veg items are labelled, but one kitchen prepares everything, so traces of common allergens such as dairy, gluten, soy and sesame may be present. If you have an allergy, message us before ordering.</p>
        <h2>Content</h2>
        <p>The munchUP name, wordmark, photography and copy on this site belong to munchUP. Please ask before using them for anything other than sharing a link.</p>
        <h2>Contact</h2>
        <p>
          Questions about these terms? Use the <Link to="/contact" className="inline-link">contact page</Link>.
        </p>
      </article>
    </>
  );
}

export function Privacy() {
  return (
    <>
      <PageHero tone="cream" kicker="Small print" lines={['Privacy.']} lede={<p>Last updated {updated}.</p>} />
      <article className="legal wrap" aria-label="Privacy notice">
        <h2>The short version</h2>
        <p>We collect as little as we can. No ad trackers, no selling data, no cookies for advertising.</p>
        <h2>What we measure</h2>
        <p>The site records anonymous events such as "someone tapped Order on Swiggy from the hero" so we know which buttons work. These events carry no names, phone numbers, emails, addresses or order contents.</p>
        <h2>The contact form</h2>
        <p>If you send the form, we store your name, phone number, optional email and message so we can reply. We only store them after you tick the consent box, we do not write them into logs, and we delete them on request.</p>
        <h2>Ordering on Swiggy, Zomato or WhatsApp</h2>
        <p>When you order through one of those services, their privacy policies apply to the order and the details you give them.</p>
        <h2>Your choices</h2>
        <p>
          To see or delete anything you sent us, message us through the <Link to="/contact" className="inline-link">contact page</Link>.
        </p>
      </article>
    </>
  );
}
