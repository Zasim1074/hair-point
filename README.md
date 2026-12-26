# Hair Point

Demo website for Hair Point, a unisex salon at D-30, Bhatia Chowk, Kamla Nagar, Delhi. Built by Build IT Studio.

One real-time 3D head of hair is cut, coloured, waved, faded and tied into a bridal bun as you scroll.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000

npm run build        # production build
npm start
```

## Check it

```bash
npm run typecheck
npm run lint
npm run test:unit    # booking rules, message, hair maths
npx playwright install chromium
npm run build && npm run test:e2e   # browser tests against the production build
```

## Where things are

| Path | What |
| --- | --- |
| `src/config/salon.ts` | Phones, WhatsApp number, address, hours, links, **demo switch** |
| `src/content/` | Services and prices, looks, stylists, FAQ, story text, SEO |
| `src/engine/` | The 3D engine. `director.ts` decides what each frame shows, `groom.ts` grows the hair in a Web Worker, `stage.ts` draws it |
| `src/components/stage/` | Connects the engine to scrolling, screen size, slow devices and stills |
| `src/lib/booking/` | Validation, India time, message text, `BookingProvider` |
| `public/images/stills/` | Posters and no-WebGL pictures, rendered from the engine |
| `reference/` | The approved design. Not part of the site |

## The theme

Taken from the cover photo on the salon's Google listing: a charcoal ribbed wall, a mirror-gold HP sign with a lit cream edge, and tilted warm white light tubes. The 3D head stands in front of that wall, so hair is the only strong colour. This replaces the red theme in `reference/`.

Colours, `.ribs`, `.tube` and `.hp-sign` are in `src/app/globals.css`. The wall tone for each chapter is in `src/engine/director.ts`, and for each studio shade in `src/content/studio.ts`.

## Good to know

- **Demo mode** is on. "Send on WhatsApp" sends nothing and every page is `noindex`. Both follow `demo` in `src/config/salon.ts`.
- **Changed how the hair looks?** Run `node scripts/render-stills.mjs`, so the poster still matches the first 3D frame.
- **Adding a backend:** implement `BookingProvider` in `src/lib/booking/provider.ts` and export it as `bookingProvider`. The form does not change.
- **Site address:** set `NEXT_PUBLIC_SITE_URL`, for example `https://example.com`, before building for a real domain.
- `assets-src/` (119 MB of image masters) is kept out of git. Back it up separately.

GSAP is used under its standard no-charge licence. Fonts are Rozha One and Anek Latin (SIL OFL). Icon licences are in `public/icons/NOTICE.txt`.
