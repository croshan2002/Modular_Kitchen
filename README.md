# Rasoi Works: modular kitchen builder site (Day 19)

A page for a fictional modular kitchen studio in Ahmedabad, built with Vite + React, React Three Fiber, Motion, GSAP + Lenis. The page is prerendered at build time, so search engines and AI crawlers read the full text without running JavaScript.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/ = prerendered index.html + robots.txt + sitemap.xml + llms.txt
npm run preview
```

Set your real domain before a production build:

```bash
VITE_SITE_URL=https://your-domain.com npm run build
```

## What's on the page

- **Build a kitchen run**: choose an 8, 10 or 12 ft wall, then tap units in the catalogue (drawer stack, sink, hob, base cabinet, bottle pull-out, tall unit, wall cabinet, lift-up, chimney). Each unit snaps onto the counter row or the wall row.
  - Bars show how much of each row is still free.
  - Units that won't fit are disabled, with a message saying how much space is left.
  - Wall units step around tall units automatically.
- **Drag a unit sideways** in 3D to move it. The other units slide out of its way and it drops into the new slot. The ← / → buttons do the same without dragging.
- **Tap a unit** to open it: doors swing on their hinges, drawers slide out with their boxes and lift-ups rise. **Open all** opens everything at once.
- **3/4 view ↔ Elevation**: the elevation is a near-orthographic front drawing with each unit's width in mm.
- **Shutters** (matte, walnut, gloss acrylic, charcoal PU) and **countertops** (granite, quartz) restyle the model and update the **live estimate**: cabinets, countertop by running foot, installation and GST.
- Units and prices table, finishes, a 5-step process, studio address and hours, FAQ and footer.
- **Dark/light theme**: the room and the under-cabinet light follow it.

## Techniques new on this day

| Technique | Where |
| --- | --- |
| Modular snap layout: two rows, packed from the left, with wall units stepping around tall units | `layout()` in `src/three/Scene.jsx` |
| Drag to reorder in 3D: pointer capture, a ray-plane intersection on the cabinet fronts, a live preview order that slides neighbours aside, committed on release | `Module`, `onDragTo` |
| Hinged doors (pivot on the outer edge), sliding drawers with visible boxes, gas-strut lift-ups | `Module` |
| Elevation ↔ perspective camera: a far, narrow-lens camera gives a drawing-like front view, with width labels projected from 3D | `Cam` |
| Quote engine shared by the UI and the JSON-LD | `quote()` in `src/lib/content.js` |

## SEO / AEO / GEO

| Item | Where |
| --- | --- |
| Prerendered HTML (summary, units with prices, finishes, process, hours, FAQ) | `scripts/prerender.mjs` |
| Title, description, canonical, Open Graph, Twitter, OG image | `scripts/prerender.mjs`, `public/og.png` |
| JSON-LD: HomeAndConstructionBusiness (address, geo, hours, OfferCatalog of units), WebSite, WebPage, HowTo (process), FAQPage | `scripts/prerender.mjs` |
| `robots.txt` (AI crawlers allowed), `sitemap.xml`, `/llms.txt` | generated at build |
| Answer-first FAQ, prices as a table, steps as `<ol>`, `<address>`, "last updated" date | components |
| Every fact in one file | `src/lib/content.js` |

Rasoi Works is a fictional business; the address, phone number and prices are demo content.
