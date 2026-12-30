# munchUP — design plan

## Brief
- **Subject:** munchUP, a delivery-first cloud kitchen in Pune selling air-fried loaded fries bowls.
- **Audience:** students around FC Road, IT crowd in Baner and Viman Nagar, gym-goers, late-night groups.
- **Job:** in five seconds say "air-fried loaded fries bowls, Pune", then get people to Swiggy, Zomato or WhatsApp in a tap or two.
- **Assets:** nine generated brand images (hero sky, poster, Pune social, Pune share, moods group, portrait, air-fry close-up, hero wide, menu lineup). Bowls were cut out of hero-wide, hero-sky and menu-lineup with a local segmentation model (ISNet) so they can move on their own.
- **Assumptions (placeholders, see TODO.md):** order URLs, WhatsApp number, Instagram handle, prices, final ingredients, allergen copy, hours, veg and non-veg handling claims, legal pages.

## Concepts considered
| # | Territory | Idea | Anchor | Orig | Fit | Feas | Portability (low = good) |
|---|---|---|---|---|---|---|---|
| A | Place / culture | **The Pune poster wall.** Every section is a wheat-pasted poster, every badge a sticker slapped on, and the bowl is what everyone pasted it up for. | The brand photos are full of Pune walls, hand-lettered posters and stickers ("Pune eats better", Marathi signage). | 4 | 5 | 5 | 2 |
| B | Material | **Hot air.** The site is an air-fryer: steam wisps drive everything, sections "crisp" from pale to golden as you scroll. | Air-fried, not deep-fried. | 4 | 4 | 3 | 3 |
| C | Formal system | **Order ticket.** The whole site is a giant kitchen ticket that prints as you scroll. | Delivery-first kitchen. | 3 | 3 | 4 | 4 |

**Picked A, with B's steam as the idle layer**: the poster wall gives a visual language for every section (torn paper, tape, stickers, hand-lettered notes) and the rising hot-air wisps keep the one true product fact moving at rest.

## Concept card
```
Idea:        A Pune poster wall that learned how to move: every section is a pasted poster,
             every badge a sticker slapped on, and the bowl is the headliner.
Metaphor:    Wheat-paste wall + sticker sheet. Paper tears, tape holds, markers annotate.
Signature:   The pinned "CRUNCH → LOAD UP → THE LINE-UP" bowl story (GSAP ScrollTrigger scrub),
             plus the four-step "How we load it" assembly (Framer Motion springs).
Emotion:     Loud, hungry, a little cheeky. First three seconds: "oh that looks good, and it's air-fried".
Motion verb: Slap and settle. Stickers and cards land with a small overshoot and a few degrees of
             rotation, then settle like paper. Scroll-linked things glide linearly (ease none).
Screenshot:  The blue munchUP bowl sitting over a wall-width CRUNCH, with CRISPY / CHEESY / FULL-ON
             splats slapped around it.
```

## Palette (roles)
| Token | Hex | Role |
|---|---|---|
| --munch-blue | #1647d7 | Signature. Hero ground, primary button, wordmark, final CTA |
| --munch-red | #f0442e | Campaign energy: How-we-load ground, splats, display accents (large text only) |
| --munch-yellow | #ffd33d | Stickers, primary CTA on blue, step stage |
| --munch-orange | #f36b2c | Small accents (spice meter, hover fills) |
| --munch-cream | #fff4df | Breathing room ground, text on blue/ink |
| --munch-ink | #191817 | Body text, night section, footer, shadows |
| --munch-white | #fffdf8 | Cards |
Contrast rules: body text is ink on cream/yellow/white, cream on blue/ink. Cream on red only at 24px+ bold. Red text on cream only at display sizes.

## Type
- **Display:** Barlow Condensed Black 900 / ExtraBold 800 (OFL, self-hosted woff2, Latin subset). Uppercase, tracking -0.01em to -0.03em, leading 0.82–0.9.
- **Body/UI:** DM Sans variable 400–700 (opsz 14 instance). Body 17px/1.55, small UI 13–14px.
- **Marker:** Permanent Marker for sticker notes and annotations only (never essential info alone).
- **Wordmark:** Baloo 2 ExtraBold, "munch" + "UP" with a three-line red burst, as live text (no image).
Fluid scale: display `clamp(3.4rem, 13vw, 12.5rem)`; h2 `clamp(2.6rem, 8vw, 7.5rem)`; h3 `clamp(1.6rem, 3vw, 2.4rem)`.

## Grid & rhythm
12 columns, 24px gutter (16px under 768), max content 1360px, page gutter clamp(16px, 4vw, 56px). Background words bleed to the viewport edge. Section padding alternates: tall (clamp 96–180px), medium (72–120px), tight strips (ticker, checker). Rule: copy aligns to column starts; images are allowed to break the column and the section edge.

## Shape
Posters and cards: 4px radius (paper). Buttons: full pill (sticker). Stickers: circles and starbursts. Torn edges between sections via SVG masks. Shadows: hard offset ink shadow (0 6px 0) like a print, never soft glows.

## Motion language
- One ease family: `power3.out` for entrances (GSAP) and the spring `{stiffness: 300, damping: 20, mass: 0.8}` for food and stickers (Framer). Scroll-linked: `ease: 'none'`, `scrub: 0.7`.
- Durations: small UI 180–240ms, cards 500–700ms, section curtains 700ms. Stagger 40–70ms.
- Idle: steam wisps rise off every hero bowl, the ticker runs, the AIR-FRIED stamp rotates slowly. All on GSAP's ticker; paused off screen; off under reduced motion.
- Micro-interactions (one per role):
  - Primary buttons: "sticker press" (lift on hover with the hard shadow growing, squash to 0.97 on press, inner arrow slides).
  - Nav links: marker underline draws in (scaleX from left).
  - Menu cards: few-degree tilt toward pointer + bowl spins 8° and scales 1.04.
  - Ingredient chips: outline dashes animate and a short description slides open.
- Page transitions: blue curtain with a torn top edge sweeps up, wordmark slaps on, page swaps, curtain leaves upward.

## Composition plan

### Home
```
[1 HERO — cobalt]                    [2 STORY — pinned, cream→yellow→cream]
| AIR-FRIED.        (stamp)  |       |   C R U N C H  (wall-width word) |
| FULL-ON.       ┌─bowl-hand─┐      |       ( bowl centred )            |
| CRAVINGS.      │  steam    │      → bowl shrinks right, copy left,    |
| sub + [Swiggy][Zomato]     │      |   facts right; word → LOAD UP,    |
|=========ticker on yellow========|  |   air-fry photo + splats; bowl    |
                                     |   rises; THE LINE-UP + 3 bowls    |
[3 MENU PREVIEW — cream]             [4 PICK YOUR SIDE — split]
| MEET YOUR NEW OBSESSION.   |       | VEG (blue)   | poster | NON-VEG   |
| [card][card][card] posters |       | bowls list   | taped  | (red)     |
| bowls break out the top    |       |              |        |           |
[5 HOW WE LOAD IT — red]             [6 PUNE IS LOADING — ink night]
| ┌ framed yellow window ──┐ |       | polaroids pasted | area tags x3  |
| │ assembly stage │ steps │ |       | FC Road / Viman Nagar / Baner   |
| └────────────────────────┘ |       | tag-us sticker, maps CTA        |
[7 GROUP ORDER — yellow]             [8 FINAL CTA — cobalt]   [9 FOOTER — ink]
| group photo | WhatsApp CTA |       | YOU BRING THE CRAVING. ...      |
```
Phone (390): hero type 17vw, bowl below copy, no pin in the story (stacked reveals with a short scrubbed parallax on the bowl), cards in a snap carousel with prev/next, split section stacks, steps become a horizontal stepper under the stage, sticky bottom order bar after the first viewport.

### Inner pages
- **/menu**: h1 "THE FULL LOADOUT", filter bar (All / Veg / Non-veg / Popular / Spicy, URL `?filter=`), poster grid.
- **/menu/:slug**: split hero (bowl on colour block / copy), ingredient chips, spice + veg, order buttons, "also on the wall" strip.
- **/how-it-works**: full-height assembly module, then air-fry explainer with the close-up and the portrait poster.
- **/about**: manifesto in giant type, three principles as an editorial list, portrait poster.
- **/locations**: three area panels, area checker input, Maps links, fallback.
- **/contact**: WhatsApp, Instagram, collab/catering form posting to `/api/leads`.
- **/terms**, **/privacy**: readable long-form drafts, flagged for legal review.
- **404**: "This bowl went missing." with the empty bowl container.

## Genericness test
- A generic build would centre a burger-style hero over a gradient and use three equal feature cards. Changed: the hero is a bottom-anchored hand-held bowl with a wall-width type stack; the "features" are a pinned story and the cards are posters with the real bowls breaking out of them.
- A generic build would add testimonials. Changed: no invented reviews; the social section is Pune areas + "tag us" + real brand photos.
- A generic build would fade-up every section. Changed: one verb (slap and settle) and one signature pin; other sections move only where it explains something.

## Decisions
- No loader: it's a food ordering site; the hero must be readable and orderable on first paint.
- Under reduced motion: no Lenis, no pin, no scrub, steps change instantly with a fade, steam and ticker stop, all text visible.
