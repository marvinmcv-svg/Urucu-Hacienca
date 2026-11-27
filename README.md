# Haciendas Urucú: website

Multilingual (ES / EN / PT) site for Haciendas Urucú, with a WhatsApp concierge and **Marvin**, an AI assistant.
Built with Astro (static pages and one serverless function) and Tailwind CSS 4. Deployed on Vercel.

See `PLAN.md` for the design and the reasoning behind it.

## Run locally
```bash
npm install
npm run dev            # http://localhost:4321/es/
npm test               # WhatsApp links + translation completeness
npx astro check        # type check
npm run build          # production build (Vercel output)
```
Marvin needs `ANTHROPIC_API_KEY` in your environment. See `.env.example`. Without it, the chat shows a polite error and offers WhatsApp instead.

## Where things live
| What | File |
|---|---|
| UI text in all 3 languages | `src/i18n/ui.ts` |
| Animals (plantel) | Google Sheet, fallback `src/data/animals.ts` |
| Auctions & shows (catalogue pages, lots) | Google Sheet, fallback `src/data/events.ts` |
| Breeds, AI results, awards, contact info | `src/data/site.ts` |
| Videos & gallery photos | `src/data/videos.ts` |
| WhatsApp number & prefilled messages | `src/lib/wa.ts` |
| Marvin's knowledge (built from the data files above) | `src/lib/marvin-prompt.ts` |
| Marvin API endpoint | `src/pages/api/marvin.ts` |

Edit a data file, and the pages **and Marvin's knowledge** update together on the next deploy.

## Updating animals and auctions (Google Sheet)
The live site reads animals (including genetic evaluations), auctions, lots and customers from the Google Sheet **"Haciendas Urucú · Contenido del sitio web"** (tabs *Animales*, *Remates*, *Lotes*, *Clientes*; instructions for the team are in its first tab).
- Set `CONTENT_SHEET_ID` in Vercel to the sheet's ID, and share the sheet as *Anyone with the link: Viewer* (it holds only public content).
- Pages that show animals and auctions are rendered on request and cached for 10 minutes, and the sheet is re-read every 5, so edits appear within about 15 minutes without a deploy.
- If the variable is missing or the sheet can't be read, the site uses `src/data/animals.ts` and `src/data/events.ts`. Keep those roughly in step as a backup.
- Photos in the sheet can be a Google Drive link (shared with anyone with the link) or the name of a photo in `src/assets/photos`.

## Genetics, customers and field mode
- **Genetic evaluation**: per animal, the programme, index, Top %, DEPs, scrotal circumference, weight and semen availability (sheet columns in red). Shown on the animal page; animals can be compared at `/es/genetica/comparar/`.
- **Customers**: the *Clientes* tab feeds the map and testimonials on Nosotros (and the home page once a customer has a quote). Only add customers who agreed to appear.
- **Pen cards**: `/es/plantel/<slug>/ficha/` and `/es/remates/<slug>/fichas/` print A6 cards with a QR code to the animal page. Reprint them if the domain changes.
- **Offline**: `public/sw.js` keeps visited pages and images on the phone; "Guardar para ver sin señal" on an auction page saves the whole catalogue. Bump `VERSION` in `sw.js` if its caching rules change.

## "Avísenme" auction alerts
Buyers leave their name, WhatsApp and breeds of interest on the home page, the Remates list and every auction page. Sign-ups go to the **private** sheet "Haciendas Urucú · Avísenme (privado)":
1. Open that sheet → Extensions → Apps Script, paste `scripts/avisenme.gs`, save.
2. Deploy → New deployment → Web app → Execute as *Me* → Who has access *Anyone* → Deploy, and allow the permissions.
3. Put the Web app URL in Vercel as `ALERTS_WEBHOOK_URL` and redeploy.

Until then the form hands the buyer's details over on WhatsApp, so no sign-up is lost.

## Adding an auction (remate)
With the Google Sheet connected, add a row in *Remates* and its lots in *Lotes*. Without it, edit the data file:
Each auction gets its own catalogue page at `/es/remates/<slug>/` (also `/en/` and `/pt/`), with a countdown, "add to calendar" links, a WhatsApp button per lot and a share button.
1. In `src/data/events.ts`, add an entry at the top of `events`:
   ```ts
   {
     slug: 'evolucion-genetica-sindi-2027',          // the page address
     name: '5.º Remate Evolución Genética Sindi',
     kind: 'auction',
     date: '2027-03-06T11:00:00-04:00',               // Bolivia time
     hours: 5,                                        // optional, default 4
     venue: 'Salón Guaraní · Fexpocruz',
     stream: 'https://…',                             // optional live-stream link
     catalogue: 'https://…/catalogo.pdf',             // optional PDF
     lots: [
       { lot: 3, animal: 'Galáctico FIV Urucú', slug: 'galactico-fiv-urucu' },  // an animal from animals.ts: photo, pedigree… filled in
       { lot: 8, animal: 'Ternera 512', breed: 'sindi', sex: 'f', born: '2025-09-01', pedigree: 'Sire × Dam (MGS)', photo: 'ternera-512' },
     ],
   },
   ```
2. Deploy. The home page, the Remates list and Marvin pick it up. "Next auction" switches over by itself once the date has passed.

## Adding media
1. Put the original file in `assets/instagram/` using the name format `NN-short-name-<postId>.jpg|mp4`.
2. Run `npm run media`. This needs ffmpeg. Photos go to `src/assets/photos/`; videos and posters go to `public/media/`.
3. Reference it by its short name in the data files (for example `photo: 'short-name'`).

## Deploy (Vercel)
1. Import the repo in Vercel. The framework preset is detected as Astro.
2. Under Settings → Environment Variables, add `ANTHROPIC_API_KEY`. Optionally add `MARVIN_MODEL`: the default is `claude-opus-5-5`, and `claude-haiku-5-5` is far cheaper for a chat widget.
3. Set a monthly spend limit in the Anthropic Console.
4. Turn on Vercel Web Analytics to see `wa_click` (by intent) and `marvin_open` events.
