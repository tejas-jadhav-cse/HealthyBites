# Healthy Bites

The website for Dhanavi's Healthy Bites, Nashik. Version 3: laid out and animated like thunder-buns.com, in our own
brand, words and shapes.
Home, Menu, Outlets, Our Story and Franchise, in English, Marathi (`/mr`) and Hindi (`/hi`).

## Run it

Needs Node 20.9 or newer.

```
npm install
npm run dev      # http://localhost:3000, or the next free port
npm run build    # production build
npm start        # serve that build
npm test         # prices, opening hours, form rules, headline length, banned words
```

## Before launch

Nothing on the site is made up. What we do not know shows in `[brackets]`; what has not been
photographed shows as a green block with the name of the shot. Still needed from the owner:

| What | Where it goes |
| --- | --- |
| Photos and videos; the list with sizes is in `src/content/shots.ts` | `public/media`, then `src/content/shots.ts` |
| Cut-out photos of the dishes, starting with the bestsellers | `cutouts` in `src/content/shots.ts` |
| Indira Nagar: address, phone, hours, Swiggy link if there is one, and a Google Maps listing | outlet |
| Every other outlet | outlet |
| Prices: stuff chaap, mushroom, paneer tikka, extra cream. Check the others are current | format, extra |
| Which four flavours are the bestsellers. They then come first in the row | settings |
| First names of the four people in the team videos | settings |
| FSSAI licence number | settings |
| How it started, and the franchise terms | `src/i18n/*.ts` (`storyPage`, `franchisePage`) |
| The logo as a vector file (SVG, AI or PDF), for sharper print and very large screens | `public/media`, `logo` in `src/content/shots.ts` |
| A native speaker to read the Marathi and Hindi | `src/i18n/mr.ts`, `src/i18n/hi.ts` |

Until `SITE_LIVE=true`, search engines are kept out and the footer carries a draft note.

## Change the content

**Photos and videos.** Put the file in `public/media`, then set `src` for that shot in
`src/content/shots.ts`. Videos: MP4 (H.264), no more than about 3 MB, with a still frame as `poster`.
Only real photos of Healthy Bites: no stock, no AI images.

**Logo.** `public/media/logo.png` is the owner's own artwork with only the black background taken off
(`npm run logo -- "path/to/logo.jpg"`, which also makes the browser-tab icons). It always sits on cream or lime:
its maroon parts disappear on dark green.

**Google Maps.** Each outlet carries the embed address Google gives under Share → Embed a map. The map loads
only when a reader gets near it, so it does not slow the page down. No key or payment is needed.

**Rating and reviews.** The rating is typed in by hand; update it now and then. Reviews are quoted word for word.
To shorten one, leave out whole sentences.

**Menu, prices, outlets, links, without a CMS:** edit `src/content/defaults.ts`. A fact you do not have is `null`.

**With Sanity,** so the shop can edit them:

1. Create a free project at sanity.io. Note the project ID.
2. `cd studio`, copy `.env.example` to `.env`, fill in the ID, run `npm install`, then `npm run dev`.
3. Load today's menu: `npx sanity dataset import seed.ndjson production`.
   (`npm run cms:seed` in the main folder rebuilds that file from `defaults.ts`.)
4. Set `SANITY_PROJECT_ID` for the website. Edits show within five minutes.
5. `npm run deploy` in `studio` puts the editor online.

If Sanity is down, the site falls back to `defaults.ts`.

**Words.** `src/i18n/en.ts`, `mr.ts`, `hi.ts`. Headlines stay at six words or fewer; `npm test` checks this.

## Put it online (Vercel)

Import the repository and set the variables listed in `.env.example`. All are optional except
`NEXT_PUBLIC_SITE_URL`, and `SITE_LIVE=true` when it is ready to be found.

**Franchise form.** Leads go by email (Resend), into a Google Sheet
(`docs/google-sheet-webhook.gs` has the steps), or both. With neither set, the form says it is not connected
yet and points to the phone. The limit of five enquiries per ten minutes counts per server; add a Vercel
firewall rule if spam gets through.

**Analytics.** Plausible, without cookies. Events: `order_click` (with the channel and outlet),
`directions_click`, `franchise_submit`.

## House rules

- **Colours** are the eight tokens in `src/app/globals.css`, nothing else. Red is only the dot on the "spicy" tag.
- **Type:** Bowlby One for headlines, Anton for second lines, names and prices, Satoshi for text. Marathi and
  Hindi headlines use a wide cut of Anek Devanagari; their text uses the phone's own font.
- **Headlines** go through `components/ui/Title.tsx`. It works out how wide the longest line is, so nothing runs
  off a phone.
- **Buttons** are `components/ui/Sticker.tsx`: a tilted yellow label. Do not add a second kind.
- **Shapes** (zigzags, embers, flame edges) are our own drawings in `components/ui/Shapes.tsx`.

## How it moves

No animation library. The only extra is Lenis (smooth mouse wheel; computers only) and Embla (swipe rows).

| What | Where |
| --- | --- |
| Headlines rise line by line, text, stickers and shapes appear | `data-reveal="…"`: `components/motion/engine.ts` spots them, `globals.css` moves them |
| Hero drift and the turning 4.4 badge | `data-progress` gives an element `--p` from 0 to 1 |
| Cards that stack like a deck | `components/motion/Deck.tsx` |
| Photos that get pushed by the mouse | `components/motion/Shove.tsx` around `data-shove` elements |
| Team portraits making room | `components/home/Team.tsx` |
| Page changes | `src/app/[lang]/template.tsx` |
| Menu sheet, header slipping away | `components/layout/Header.tsx` |

With reduced motion switched on, nothing moves by itself. Sections below the first screen are wrapped in `Later`,
so phones draw them only when you get near.

**Licences.** Bowlby One, Anton and Anek Devanagari are under the Open Font License (files in `src/assets`; Bowlby One
must stay unmodified because its name is reserved). Satoshi comes from Fontshare under the ITF Free Font License:
free for commercial sites, but the files may not be sold or passed on by themselves. The outline of Maharashtra is
made from OpenStreetMap data; its credit in the footer has to stay.
