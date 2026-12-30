# Content model

All launch content is typed in `packages/content/src` and shared by the web app and the API.

- `menu.ts`: `MenuItem` (slug, name, category veg | nonveg | vegan | mixed, description, longDescription, ingredients with notes, spiceLevel 0-3, image key, tone, price or priceLabel, badges, optional Swiggy/Zomato deep links, `placeholder`). Filters: all, veg, non-veg, popular, spicy (`?filter=` in the URL).
- `locations.ts`: delivery areas with neighbourhood aliases for the area checker and a Maps query.
- `routes.ts`: route matching and per-route title + description used by SSR, the sitemap and client-side title updates.
- `links.ts`: order URL builder (UTM tags, WhatsApp prefilled message) and public config resolved from env.
- `analytics.ts`: the event allowlist and the metadata sanitiser used by both sides.

Add a bowl: add an entry to `menu`, put a transparent PNG in `assets/source/cutouts`, add it to `scripts/process-assets.mjs`, run `pnpm assets:process`. The detail page, sitemap, JSON-LD and menu grid pick it up automatically.
