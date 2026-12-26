# What we need from the salon

Everything here goes into two places: `src/config/salon.ts` and the files in `src/content/`. No other code changes.

## Must have before launch

| We need | Now | Where it goes |
| --- | --- | --- |
| WhatsApp number that receives bookings | +91 98113 32955, assumed | `whatsapp` in `salon.ts`: digits only, starting 91 |
| Both phone numbers confirmed | +91 98113 32955, +91 98732 16878 | `phones` in `salon.ts` |
| Original HP logo file (SVG, AI or PDF) | Redrawn by us from the Google cover photo | Paths in `src/components/ui/hp-mark.tsx`, and the icons in `public/brand/` |
| Is the charcoal wall with the gold HP sign the current interior? | Assumed from the Google cover photo | Colours at the top of `src/app/globals.css` |
| Opening hours, and any weekly off | 9 AM to 11 PM every day, assumed | `hours` in `salon.ts`, then `confirmed: true` to remove the note |
| Days that usually have the most free slots | Monday to Wednesday, a sample. Marked green in the booking form | `freeDays` in `salon.ts`, then `confirmed: true` to remove the note |
| Service list | Sample of six | `content/services.ts`, then `servicesConfirmed = true` |
| Children’s haircuts are offered, and from what age | Shown as available, without details | `children` in `content/services.ts` |
| Prices | "Ask the price" on every row | `price` in `content/services.ts`, for example `"From ₹500"` |
| Permission to use the name and Instagram link | Assumed | Written yes from the owner |
| Google rating on launch day | 4.3 from 311 reviews | `google` in `salon.ts`, then `confirmed: true` |

A weekly off day is not supported yet. If there is one, tell us and we will add it to the booking form.

## Makes the site much stronger

- **A check of the hair colour table** in `docs/HAIR_COLOURS.md` by your colourist. It decides which shades the site suggests for each skin tone.
- **Real photos of the salon's work.** The 12 lookbook pictures are illustrations and say so on the page. Send upright photos, 1200 × 1600 or larger, with written consent from anyone recognisable. Save them over the files in `public/images/looks/`, update names and descriptions in `content/looks.ts`, and set `looksIllustrative = false` once every photo is real.
- **Real before and after photos.** The story and the studio use four AI-made models with AI-made hairstyles, and the page says so. Photos of real clients, with written consent, would be much more convincing.
- **Stylists.** Name, speciality, an upright portrait and their consent. Fill in `content/stylists.ts` and the section appears by itself.
- **Service and salon photos** to replace `public/images/services/` and `public/images/craft/`. Keep the same file names and shapes. Details are in `docs/ASSETS.md`.

## Decisions for the owner

1. Is WhatsApp enough for bookings, or do you want a calendar and automatic replies later? The form is ready for a backend.
2. Which domain name? Who will own the account?
3. Should prices be public, or always on request?
