# Hair Point

Demo website for Hair Point, a unisex salon at D-30, Bhatia Chowk, Kamla Nagar, Delhi. Built by Build IT Studio with Next.js, React, TypeScript, Tailwind CSS and GSAP.

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev                      # http://localhost:3000
npm run build && npm start       # production
```

## Check it

```bash
npm run typecheck && npm run lint && npm run test:unit
npx playwright install chromium  # once
npm run build && npm run test:e2e
```

## Where things are

| Path | What |
| --- | --- |
| `src/config/salon.ts` | Phones, WhatsApp, address, hours, links and the **demo switch** |
| `src/content/` | Services, prices, looks, stylists, questions, story text, hairstyles and colours |
| `src/components/` | The page: `stage` and `story` (opening scenes), `studio` and `try-on`, `lookbook/`, `booking/` |
| `src/lib/booking/` | Form checks, India time, message text and the `BookingProvider` a real backend would replace |
| `public/images/` | All photos. `models/` has one studio photo per hairstyle, colour and skin tone |

## Good to know

- **Changing a photo:** keep the file name, then raise `photoVersion` in `src/config/photos.ts`. Browsers keep photos for a month.
- **New hairstyle:** add its photos, then its lines in `src/content/studio.ts` and in `hair` in `src/components/try-on.tsx`.
- **Full-size originals** are not in this repository. Keep them backed up.
- The models, hairstyles and lookbook photos are AI-made, and the site says so.

## Before launch

1. Owner confirms: WhatsApp number and phones, hours, services and prices, quiet days, children's haircuts, Google rating, the logo, and the hair colours suggested for each skin tone. Then set the matching `confirmed` values to `true`.
2. Set `demo: false` in `src/config/salon.ts`. This turns on WhatsApp sending **and** search indexing.
3. Set `NEXT_PUBLIC_SITE_URL` to the real domain and build again.
4. Try the site on an Android phone and an iPhone, and send one real booking from each.

GSAP is used under its standard no-charge licence. Fonts: Rozha One and Anek Latin (SIL OFL). Icon licences: `src/components/ui/icons-licence.txt`.
