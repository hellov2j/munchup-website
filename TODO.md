# Before launch: confirm or replace

Engineering is complete; these are business and content decisions (spec section 20). Everything below is a placeholder in the code today.

## Links (set in `.env`, served through `/api/config/public`)
- [ ] `PUBLIC_SWIGGY_URL`: the munchUP restaurant page. Today it falls back to Swiggy's Pune page.
- [ ] `PUBLIC_ZOMATO_URL`: the munchUP restaurant page. Today it falls back to Zomato's Pune page.
- [ ] `PUBLIC_WHATSAPP_URL`: `https://wa.me/91XXXXXXXXXX` for the support number. Today it opens WhatsApp without a recipient.
- [ ] `PUBLIC_INSTAGRAM_URL` and the handle (copy currently says "Tag us on Instagram" with no handle).
- [ ] `PUBLIC_GOOGLE_MAPS_URL` once the Maps listing exists.
- [ ] Per-item Swiggy/Zomato deep links (`swiggyUrl` / `zomatoUrl` in `packages/content/src/menu.ts`) if the platforms allow them.

## Menu (`packages/content/src/menu.ts`, every item has `placeholder: true`)
- [ ] Final names, descriptions and ingredient lists. The chicken bowl photo shows a mince-style topping; check it matches the recipe.
- [ ] Prices. Cards say "Price on Swiggy and Zomato" until `price` is set.
- [ ] Spice levels, Popular / New badges.
- [ ] Combo contents and dips.
- [ ] Vegan: no bowl is marked vegan. Add the `vegan` category and filter only when every sauce is confirmed.
- [ ] Allergen and cross-contamination copy (Terms page and item pages currently ask people to message before ordering).

## Claims to verify with the kitchen
- [ ] "Veg and non-veg bowls are prepped on separate trays, tongs and baskets" (home, Pick your side).
- [ ] "No deep-fryer in the line" and "every protein goes through the air-fryer" (How it works).
- [ ] "Less oil": the spec asks for legal review of any nutrition-adjacent claim.

## Locations (`packages/content/src/locations.ts`)
- [ ] Confirm FC Road, Viman Nagar and Baner, and the neighbourhood aliases used by the area checker.
- [ ] Opening hours (Locations page says "confirmed at launch").

## Legal and business
- [ ] Registered business name and address (JSON-LD currently says Pune, MH, IN).
- [ ] Terms and Privacy pages are drafts written for this site; get them reviewed.
- [ ] Photography and generated-image usage rights for all assets in `assets/source`.
- [ ] Final wordmark files. The site uses a live-text wordmark set in Baloo 2; swap in the official SVG if there is one.

## Operations
- [ ] Production domain in `PUBLIC_SITE_URL` (canonical URLs, sitemap, OG image URLs).
- [ ] Analytics provider (Plausible/Umami recommended) wired into `apps/api/src/services/analytics.ts`.
- [ ] Lead storage: replace the NDJSON file with the CRM named in `LEADS_STORAGE_URL`.
- [ ] Error monitoring (Sentry or similar) before public launch.
- [ ] Real customer quotes, only with consent, if a reviews section is wanted later. None are invented on the site.
