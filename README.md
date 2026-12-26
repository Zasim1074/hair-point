# Hair Point

Demo website for Hair Point, a unisex salon at D-30, Bhatia Chowk, Kamla Nagar, Delhi. Built by Build IT Studio.

The same models get a new cut, colour, waves, fade and bridal bun as you scroll: a light from the salon's wall crosses the photo and the hair has changed behind it.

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
npm run test:unit    # booking rules and message
npx playwright install chromium
npm run build && npm run test:e2e   # browser tests against the production build
```

## Where things are

| Path | What |
| --- | --- |
| `src/config/salon.ts` | Phones, WhatsApp number, address, hours, links, **demo switch** |
| `src/content/` | Services and prices, looks, stylists, FAQ, story text, SEO |
| `src/lib/audience.ts`, `src/components/audience-dialog.tsx` | The "Who is the haircut for?" popup. It asks once: the answer is kept in the visitor's browser (`localStorage`) |
| `src/content/story.ts`, `services.ts`, `studio.ts` | What women, men and everyone see: `chaptersFor`, `servicesFor`, `stylesFor` |
| `src/config/photos.ts` | **Raise `photoVersion` whenever a photo changes under the same name**, or people keep seeing the old one |
| `src/components/stage.tsx` | The story photos and the light that crosses with the scroll |
| `src/components/try-on.tsx` | The studio photo with the before and after light |
| `public/images/models/` | Story cutouts, and one studio photo per style and colour |
| `src/lib/booking/` | Validation, India time, message text, `BookingProvider` |
| `reference/` | The approved design. Not part of the site |

## The theme

Taken from the cover photo on the salon's Google listing: a charcoal ribbed wall, a mirror-gold HP sign with a lit cream edge, and tilted warm white light tubes. The models stand in front of that wall, so hair is the only strong colour. This replaces the red theme in `reference/`.

Colours, `.ribs`, `.tube` and `.hp-sign` are in `src/app/globals.css`.

## Good to know

- **Demo mode** is on. "Send on WhatsApp" sends nothing and every page is `noindex`. Both follow `demo` in `src/config/salon.ts`.
- **Adding a backend:** implement `BookingProvider` in `src/lib/booking/provider.ts` and export it as `bookingProvider`. The form does not change.
- **Site address:** set `NEXT_PUBLIC_SITE_URL`, for example `https://example.com`, before building for a real domain.
- `assets-src/` (119 MB of image masters) is kept out of git. Back it up separately.

GSAP is used under its standard no-charge licence. Fonts are Rozha One and Anek Latin (SIL OFL). Icon licences are in `public/icons/NOTICE.txt`.
