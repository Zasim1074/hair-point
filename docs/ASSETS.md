# Hair Point asset guide

Hair Point · D-30, Bhatia Chowk, Kamla Nagar, Delhi

All campaign images are fictional illustrations. Keep them labelled as illustrative wherever a visitor could mistake them for actual salon work, staff, clients or premises. Never use them as before-and-after evidence.

## Files and rights

Next.js serves the paths below from `public/`. Keep the source archive outside the web root. The [contact sheet](../assets-src/contact-sheet.jpg) shows the 26 distinct images. The [manifest](../public/images/manifest.json) records the public rasters, final prompts and dimensions. The ICO entry uses its largest frame and also contains 16 and 32 pixel frames.

**Studio** means generated with OpenAI’s built-in ImageGen using the applicable account terms. No stock photograph, credit or model release is attached. The copper lob established the lighting reference. Untouched generator PNGs live in `assets-src/raw/`, alternate takes in `assets-src/alternates/` and full-resolution lossless copies with delivery filenames in `assets-src/`. Paper grain was mirrored for tiling.

**Brand** means code-rendered artwork from [Rozha One](https://github.com/google/fonts/tree/main/ofl/rozhaone) under the [SIL Open Font License 1.1](../assets-src/font/OFL.txt). The original TTF is in `assets-src/font/`. HarfBuzz shaped the Latin and Hindi text before conversion to paths. The light and dark wordmarks use Jasmine and Ink, the Hindi wordmark uses Brass and the HP monogram uses Jasmine on Lac red. Keep all four SVGs and their raster derivatives together. The social card combines both sources.

| Public file | Pixels | Source | Subject or replacement brief |
| --- | --- | --- | --- |
| `/brand/apple-touch-icon.png` | 180 × 180 | Brand | The Jasmine initials HP sit on a Lac red square. |
| `/brand/favicon.ico` | 48 × 48 | Brand | The Jasmine initials HP sit on a Lac red square. |
| `/brand/icon-192.png` | 192 × 192 | Brand | The Jasmine initials HP sit on a Lac red square. |
| `/brand/icon-512.png` | 512 × 512 | Brand | The Jasmine initials HP sit on a Lac red square. |
| `/brand/og-image.jpg` | 1200 × 630 | Brand + Studio | The Hair Point wordmark and Kamla Nagar, Delhi appear beside a woman with long black hair. |
| `/images/craft/craft-chair.webp` | 2000 × 1333 | Studio | Warm light catches the stitching on a black leather barber chair armrest. |
| `/images/craft/craft-consultation.webp` | 2000 × 1333 | Studio | A stylist lifts a lock of hair beside a mirror. |
| `/images/craft/craft-tools.webp` | 2000 × 1333 | Studio | Steel scissors, a comb, a clipper and sectioning clips lie on dark stone. |
| `/images/cutouts/cutout-clipper.png` | 683 × 2000 | Studio | A matte black clipper has a steel cutting head. |
| `/images/cutouts/cutout-clipper.webp` | 683 × 2000 | Studio | A matte black clipper has a steel cutting head. |
| `/images/cutouts/cutout-comb.png` | 667 × 2000 | Studio | A black carbon comb has fine teeth and a pointed tail. |
| `/images/cutouts/cutout-comb.webp` | 667 × 2000 | Studio | A black carbon comb has fine teeth and a pointed tail. |
| `/images/cutouts/cutout-gajra.png` | 683 × 2000 | Studio | Fresh white jasmine flowers form a curved gajra. |
| `/images/cutouts/cutout-gajra.webp` | 683 × 2000 | Studio | Fresh white jasmine flowers form a curved gajra. |
| `/images/cutouts/cutout-scissors.png` | 1333 × 2000 | Studio | Slightly open steel hairdressing scissors have brass finger rings. |
| `/images/cutouts/cutout-scissors.webp` | 1333 × 2000 | Studio | Slightly open steel hairdressing scissors have brass finger rings. |
| `/images/looks/look-bridal-bun.webp` | 1200 × 1600 | Studio | A bride wears a low bun wrapped in jasmine beside a gold jhumka. |
| `/images/looks/look-burgundy-waves.webp` | 1200 × 1600 | Studio | Deep burgundy waves rest on a woman’s shoulders. |
| `/images/looks/look-chocolate-waves.webp` | 1200 × 1600 | Studio | Soft chocolate brown waves fall down a woman’s back. |
| `/images/looks/look-copper-lob.webp` | 1200 × 1600 | Studio | A blunt copper lob ends at the collarbone. |
| `/images/looks/look-curly-fade.webp` | 1200 × 1600 | Studio | A man wears black curls above closely faded sides. |
| `/images/looks/look-fade-beard.webp` | 1200 × 1600 | Studio | A short fade meets a full beard with a sharply defined edge. |
| `/images/looks/look-groom.webp` | 1200 × 1600 | Studio | A groom wears swept-back hair and a trimmed beard above an ivory sherwani. |
| `/images/looks/look-honey-lengths.webp` | 1200 × 1600 | Studio | Honey balayage runs through long dark brown waves. |
| `/images/looks/look-long-black.webp` | 1200 × 1600 | Studio | Straight glossy black hair falls down a woman’s back to her waist. |
| `/images/looks/look-natural-curls.webp` | 1200 × 1600 | Studio | Defined black curls frame a woman’s face in profile. |
| `/images/looks/look-side-part.webp` | 1200 × 1600 | Studio | A low taper complements a classic side part. |
| `/images/looks/look-textured-crop.webp` | 1200 × 1600 | Studio | A textured crop blends into a mid skin fade at the back. |
| `/images/services/service-beauty.webp` | 1200 × 1500 | Studio | A beautician stretches a fine thread across an eyebrow. |
| `/images/services/service-bridal.webp` | 1200 × 1500 | Studio | A stylist pins fresh jasmine around a low bridal bun. |
| `/images/services/service-colour.webp` | 1200 × 1500 | Studio | A gloved stylist brushes copper colour onto hair laid over foil. |
| `/images/services/service-fade-beard.webp` | 1200 × 1500 | Studio | A barber guides clippers along a fade behind the ear. |
| `/images/services/service-haircut.webp` | 1200 × 1500 | Studio | Scissors trim wet black hair held straight between two fingers. |
| `/images/services/service-treatment.webp` | 1200 × 1500 | Studio | A stylist smooths cream through wet hair at a basin. |
| `/images/textures/paper-grain.webp` | 1024 × 1024 | Studio | Fine grain covers a neutral grey paper surface. |

## Replacing illustrations

1. Obtain the photographer’s commercial permission and the consent of anyone identifiable. Archive the original privately under a new versioned name. Keep releases, personal details and GPS metadata out of the site.
2. Match the subject in the table. For looks, retain the whole style with 8% headroom and keep the bottom 15% clear of important detail. For services, frame hands and the action without full faces. For craft, crop to a detail. For cutouts, mask the object on transparency and replace both formats. Use a seamless neutral scan for the texture.
3. Crop to the listed dimensions without stretching or enlarging beyond 1.5×. Strip metadata, export sRGB WebP at quality 80–85 and keep photos below 220 KB for portraits or 350 KB for landscapes. Preserve the URL. Recompose the social card when the long black look changes. Rebuild icons from the monogram only when the identity changes.
4. Update the manifest with accurate alt text, source, allowed public credit, licence, dimensions and review status. Use a null prompt for real photography. Set illustrative to false only for verified salon work. Refresh the contact sheet and check the actual crops before publishing.

## Downloaded icons

Originals and licences are in `assets-src/icons/`. Ship [the notices](../public/icons/NOTICE.txt) with the icons. Lucide uses ISC with MIT notices for Feather derivatives. Simple Icons 13.21.0 uses CC0 for the collection. Brand marks retain their respective trademark restrictions. Replace a changed icon from its official source and preserve its 24 × 24 viewBox, currentColor and Lucide stroke width of 1.75.

- [phone.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/phone.svg) from Lucide (ISC / Feather MIT)
- [map-pin.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/map-pin.svg) from Lucide (ISC / Feather MIT)
- [clock.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/clock.svg) from Lucide (ISC / Feather MIT)
- [calendar.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/calendar.svg) from Lucide (ISC / Feather MIT)
- [scissors.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/scissors.svg) from Lucide (ISC / Feather MIT)
- [menu.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/menu.svg) from Lucide (ISC / Feather MIT)
- [x.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/x.svg) from Lucide (ISC / Feather MIT)
- [chevron-down.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/chevron-down.svg) from Lucide (ISC / Feather MIT)
- [chevron-left.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/chevron-left.svg) from Lucide (ISC / Feather MIT)
- [chevron-right.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/chevron-right.svg) from Lucide (ISC / Feather MIT)
- [arrow-up.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/arrow-up.svg) from Lucide (ISC / Feather MIT)
- [copy.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/copy.svg) from Lucide (ISC / Feather MIT)
- [check.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/check.svg) from Lucide (ISC / Feather MIT)
- [star.svg](https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/star.svg) from Lucide (ISC / Feather MIT)
- [whatsapp.svg](https://raw.githubusercontent.com/simple-icons/simple-icons/13.21.0/icons/whatsapp.svg) from Simple Icons (CC0)
- [instagram.svg](https://raw.githubusercontent.com/simple-icons/simple-icons/13.21.0/icons/instagram.svg) from Simple Icons (CC0)
- [googlemaps.svg](https://raw.githubusercontent.com/simple-icons/simple-icons/13.21.0/icons/googlemaps.svg) from Simple Icons (CC0)
