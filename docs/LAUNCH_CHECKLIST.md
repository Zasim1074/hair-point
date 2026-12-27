# Launch checklist

## Content
- [ ] Every "must have" in `CLIENT_HANDOFF.md` supplied and entered
- [ ] Google rating checked on the day, note removed
- [ ] Lookbook photos real, or still labelled as illustrations
- [ ] Footer line about the design concept gone (it follows the demo switch)
- [ ] Privacy page read and approved by the owner

## Switch to live
- [ ] `demo: false` in `src/config/salon.ts`. This turns on WhatsApp sending **and** search indexing
- [ ] `NEXT_PUBLIC_SITE_URL` set to the real domain before building
- [ ] Share picture `public/brand/og-image.jpg` checked in a WhatsApp chat

## Test on real devices
- [ ] A mid-range Android (4 GB RAM) in Chrome: story scrolls smoothly, the hair changes with the light, dragging across the studio photo compares
- [ ] An iPhone in Safari, including Low Power Mode
- [ ] Send one real booking on each and confirm it reaches the salon's WhatsApp
- [ ] Both phone links dial the right number, directions open the right place

## Quality
- [ ] `npm run typecheck && npm run lint && npm run test:unit && npm run build && npm run test:e2e`
- [ ] Lighthouse on the real domain: mobile 90+ performance, 95+ accessibility
- [ ] `/robots.txt` and `/sitemap.xml` show the real domain, and pages no longer carry `noindex`
- [ ] Submit the sitemap in Google Search Console and add the site to the Google Business Profile
