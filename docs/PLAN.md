# Hair Point: build plan

**Goal.** A demo the salon owner opens on a phone and wants to own. The drama is one 3D head of hair that changes with scroll. Everything else is calm, sharp and quick.

## Shape
- Next.js App Router, statically rendered. Pages: `/`, `/book`, `/privacy`, 404.
- Editable facts in `src/config/salon.ts`, copy and lists in `src/content/`.
- `src/engine/` holds the 3D. Hair and bust maths have no Three.js import, so they run in a Web Worker. Only `stage.ts` and `props.ts` touch Three.js.
- One fixed stage sits behind the story and the studio. Opaque sections scroll over it.
- The stage runtime owns the frame loop, backdrop colour and stills. It works with or without WebGL.
- GSAP ScrollTrigger owns story progress and chapter text opacity. Motion owns sheets, dialogs and the viewer. They never share a property.
- Booking draft lives in one small store shared by the page section, the sheet and `/book`.

## Loading order
1. HTML, CSS, display font, poster still. The first frame is complete here.
2. Hydration, then ScrollTrigger when idle.
3. After `load` and idle: Three.js, worker, first hairstyle, crossfade.
4. Remaining hairstyles, one at a time, in the worker.

## Engine fixes
| Weak spot | Cause | Fix |
| --- | --- | --- |
| Dotted stubble on the fade | Tiny strands seen end-on | Fade painted on the scalp as a gradient, strands laid flat and thinned towards the neck |
| Shaggy waves to crop | Long and short strands averaged point by point | Strands shorten along their own length first, then settle into the new shape |
| Spikes at the crown | Strands pulled across the parting by the wrong clump | Hair fans out from a parting line, clumps stay on their own side, strands are smoothed |
| Flat steel | Flat extruded blades reflect one colour | Lofted, curved blades with a ground edge |
| Pop when the cut ends | The lob was a separate groom | The lob is the long groom trimmed on the cut line |
| Torso ends in mid-air | Body modelled too short | Body extended below every camera |
| Head turns past profile | Limit was 1.72 rad | Clamped inside the engine, below 1.57 |

## Order
Scaffold, engine, story, studio, services, lookbook, booking, remaining sections, SEO, tests, three review passes.

## Change: theme from the real salon (26 December 2026)

The red theme was replaced with the salon's own interior, at the client's request. See "The theme" in `README.md`.

## Change: photos instead of the 3D head (26 December 2026)

At the client's request the 3D engine was removed. The story and the studio now use the client's four models, with only the hair changed. The engine is in git history before this change (`src/engine/`).

## Change: women, men or both, one wall, and an iPhone (26 December 2026)

At the client's request:

- A popup asks who the haircut is for each time the site opens. Women and Men change the story, services, studio and lookbook. Unisex and Skip show everything. The header opens it again.
- The 12 lookbook photos stand in front of the same wall as the first screen. The versions with coloured backdrops are in `assets-src/` and in git history.
- The models' jackets are shown in full on wide screens. The shoulder that the photo cut off was extended.
- The booking message is shown in WhatsApp on a drawn iPhone.
- Story photos load one chapter ahead. All other photos load when they come near the screen.

## Change: one closing screen, and colours by skin tone (26 December 2026)

At the client's request:

- Visit and the questions are one screen on the salon's wall, and the home page ends there. The row of footer links was removed later the same day, at the client's request. `/book`, `/privacy` and the 404 page keep the full footer.
- The studio suggests hair colours by skin tone (fair, wheatish, dusky) and by gender. New shades: mahogany, ash brown, espresso, chestnut. The research is in `docs/HAIR_COLOURS.md`.

## Change: the header hides on the way down (26 December 2026)

At the client's request, the header slides away while scrolling down and returns on any scroll up. It stays for anyone using the Tab key inside it. On phones held sideways, the first swipe over the lookbook photos no longer gets stuck.

## Change: real haircuts (26 December 2026)

- Each style in the story and the studio is now its own haircut on the same four models, made with `docs/HAIR_PROMPTS.md`.
- The 12 originals are in `public/models/haircuts/`. They are not in git, so back them up with the four model photos.
- The share picture shows the current site.

## Change: days in one row, quiet days in green (26 December 2026)

At the client's request, the booking form shows the days in one row: a week fills it on laptops, the rest are a scroll or a tap on "Later dates" away. A green dot marks the weekdays that usually have the most free slots. The site has no live calendar, so these come from `freeDays` in `src/config/salon.ts` and are labelled as a sample until the salon confirms them.

## Change: clean hair colours (26 December 2026)

The client saw dye colour on the scalp and forehead. All the coloured hair photos were made again as image edits (prompt in `docs/HAIR_PROMPTS.md`) in place of our own colouring script, so the skin stays natural in every shade. Most were made with Codex, the men's burgundy with Antigravity. Ash brown on the long, lob and bun looks was shifted from another shade of the same clean photo, and two burgundy partings were given back their undyed skin colour. Full-size copies are in `public/models/colours/`, not in git.

## Change: the popup asks once (26 December 2026)

At the client's request, the "Who is the haircut for?" popup no longer returns on every refresh. The answer, or a skip, is kept in the visitor's browser. The header button still changes it.

## Change: smoother story on phones (26 December 2026)

The story used to redraw the full screen on every scroll step. Each photo now sits in a leaning frame that slides (`--x`), and only the moving photos and light get their own layer (`data-show`), so the graphics chip moves them without redrawing. Measured on the same machine at 3x pixels: graphics work per frame 1.7 ms before, 0.3 ms after. The look is unchanged. The menu, booking sheet and photo viewer share `src/components/ui/sheet.tsx`.

## Change: tools at work in the studio (26 December 2026)

Picking a new hairstyle brings in the scissors with a comb, or with a clipper for the men's cuts. They start at the crown and follow the hair on show down to its ends (`hair` in `try-on.tsx`; a new style needs its line there), with cut strands falling. They work for about 2 seconds, or until the new photo has loaded, then leave as the light brings in the cut. A new colour, or going between the woman and the man, only uses the light. Visitors who ask for less motion see no tools. The old design in `reference/` has done its job and is removed; it stays in the git history.

## Change: the model has the chosen skin tone (26 December 2026)

Fair and Dusky used to change only the suggested hair colours. Now the model changes too: every studio photo has a `-fair` and a `-dusky` file beside the original, which is Wheatish and is also used for All. They are made from the originals by changing the lightness and warmth of the skin only (face, neck, arms), never the hair. Every new hairstyle or colour needs both files.

## Change: the lookbook fits one screen (26 December 2026)

Laptops: the photos stand side by side like the light tubes on the wall; the one pointed at, focused or clicked opens with its name and button (it was 5 screens of uneven photos). Phones: the heading and filters stay with the cards while they travel sideways, each card has its own button, and a thin gold line shows how far along they are. The large viewer is unchanged.

## Change: a smaller project (26 December 2026)

- Pictures, icon files and old screenshots that no page used are gone from `public/` and `docs/`. Git history still has them, and `assets-src/` has the originals of the pictures.
- The image list moved from `public/images/manifest.json` to `docs/image-list.json`, so it is no longer served to visitors.
- Tailwind classes use their short form.

## Change: clothes that match the hairstyle (27 December 2026)

- Story: long hair in a festive anarkali, the lob in a navy blazer, waves in denim, the crop in a bomber jacket, the bun in a red Banarasi saree. Men: charcoal jacket, bomber jacket, groom's sherwani, charcoal jacket.
- Studio: the same idea, with a short label such as "For the wedding" from `occasions` in `src/content/studio.ts`.
- Only the clothes and jewellery are new. Faces, hair and hair colours are the earlier photos.

## Change: four new men's cuts (27 December 2026)

- New in the studio: Quiff (velvet blazer, party), Wavy flow (corduroy shirt, evening out), Classic (waistcoat and tie, office) and Slick undercut (tuxedo, reception), in all five men's colours and three skin tones. Quiff and Wavy flow are also in the Unisex list.
- Each cut is one image edit of `male 2.png`. Its colours are matched to the earlier men's photos, strand by strand. The clipped sides of the undercut keep their natural colour.
- The order of the styles keeps them on two rows on a small laptop (1190 px wide). The studio grows when its controls need more height.

## Change: no iPhone preview on phones and tablets (27 December 2026)

The booking form draws the message on an iPhone only on laptops (`laptop` in `globals.css`: 900 px or wider, with a mouse). Phones and tablets show the finished message as plain text after Send.

## Change: shorter booking form on phones and tablets (27 December 2026)

Under 900 px: services in one swipe row (they wrap from 640 px), name and mobile side by side, stylist and note behind "Add a stylist or a note", smaller fields and gaps. The Copy message link is gone on every screen.

## Change: the story text leaves to the left on phones and tablets (27 December 2026)

Up to 1188 px wide, a chapter stays pinned while the next one comes in, and its text slides out to the left with the scroll. Wider screens keep the upward move. With reduced motion the text only fades.

## Change: studio photo on squarish tablets (27 December 2026)

From 600 px wide, screens that are too short to stack the photo and its controls (wider than 19:25) put them side by side, like a laptop (`beside` in `globals.css`). Stacked, the photo cut off half of the face.
