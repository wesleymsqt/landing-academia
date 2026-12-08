# Gym · Fênix Academia

**[View live](https://wesleymsqt.github.io/landing-academia/)**

Landing page for **Fênix Academia**, a real gym in Hidrolândia, Ceará, Brazil ([@academiafenix_ce](https://www.instagram.com/academiafenix_ce/)). The site copy is in Brazilian Portuguese.

Everything on the page comes from the client's Instagram: the tagline ("Transforme o suor em conquistas. Foque, treine, supere!"), the claim "a academia mais completa da cidade", the address, the story highlights (Funcional, Desafio Fênix, Mister, Sorteios, Parceiros) and the official price table valid from January 1st, 2027. Nothing else is invented: WhatsApp, opening hours, photos and testimonials are placeholders until the client sends them, and until then every call to action opens an Instagram direct message.

The hero tells the brand story in 3D: a pile of ash with glowing embers sits on the floor. Scrolling lifts the particles in a spiral and they ignite into a phoenix made of fire, the same silhouette as the new logo, which then starts beating its wings. The motto "Foque · Treine · Supere" lights up step by step, and the copy ends with "Toda fênix começou cinza."

| Desktop | Mobile |
| --- | --- |
| ![Hero on desktop](assets/preview-desktop.jpg) | ![Hero on mobile](assets/preview-mobile.jpg) |

## Sections

1. **Interactive 3D hero**: "Transforme o suor em conquistas.", the gym's offer in one line, "Quero treinar" (Instagram DM, or WhatsApp once configured) and "Ver planos". Scroll turns the ash into the phoenix.
2. **Ribbon**: the motto as a marquee that speeds up with scroll velocity.
3. **Modalidades**: Musculação, Funcional, Desafio Fênix and Aulões e eventos (Outubro Rosa class, Mister, raffles), all taken from the Instagram highlights and posts.
4. **Por que a Fênix**: "A academia mais completa da cidade" with four differentiators.
5. **Planos**: the two real plans with a Dinheiro / Pix / Cartão switch that animates the price (R$ 50/53/55 and R$ 60/63/65), plus the full table as accessible HTML.
6. **Comunidade**: the community highlights, a photo grid with a phoenix fallback while there are no photos, and three testimonials (illustrative, flagged on the page while `CONFIG.demo` is `true`).
7. **FAQ**: native `<details>`, answered only with confirmed facts.
8. **Final CTA**: address, opening hours (pending), Instagram DM, WhatsApp (hidden until configured), "Abrir no Maps" and an embedded Google Map that only loads near the section.
9. Footer with the client's ©, address, Instagram and the "Designed & developed by wm." credit; floating DM/WhatsApp button that hides in the final CTA.

## Visual identity

- **Logo:** the original badge (a flaming phoenix over a metallic red "FÊNIX" and "ACADEMIA") was redrawn as vector art in `assets/logo.svg`. The phoenix is now built from flame-shaped feathers with a fire gradient (red at the tail, gold at the crest), "FÊNIX" keeps the metallic red and "ACADEMIA" goes gold. All lettering is converted to outlines (no font dependency). `assets/mark.svg` is the bird alone and `assets/favicon.svg` puts it on a dark tile.
- **Palette:** coal `#0d0908` / `#17100d`, ember red `#e3261b`, flame orange `#ff6a1a`, gold `#ffc23d` and ash cream `#f4ece4`. The fire gradient (red → orange → amber) is used for primary buttons, the ribbon and accent words. `#b81d14` is used for small red text on cream to keep AA contrast.
- **Typography:** **Bricolage Grotesque** (variable: width 75, weight 800, optical size 96) in uppercase for headings, and **Archivo** for text, labels and buttons. No thin serifs or small italics. The hero lines reveal from masks with extra padding so accents (Ê, Ç) and descenders are never clipped.
- References: the dark-and-fire look of the client's own posts, plus the fitness sites the client shared (huge condensed titles, program cards, pricing cards with a highlighted plan).

## Techniques

- Fully procedural scene (no GLB). The phoenix is sampled from the logo's own SVG paths with `Path2D` on a 2D canvas (40% of the points on the outline so the silhouette reads clearly), then given depth so the wings curve backwards.
- One `THREE.Points` object with a custom shader holds every particle: ash position, phoenix position and a per-particle seed/delay. Scroll progress drives a staggered morph with a rising spiral; the body ignites first and the wing tips last. Color goes from ash grey with flickering embers to a fire ramp based on height; a share of the particles keep licking upwards like flames; the wings flap once the bird is complete.
- Extra layers: rising embers across the screen and two additive radial halos (floor glow under the ash, core glow behind the bird).
- The camera starts looking down at the ash pile and ends facing the bird. On desktop the bird sits to the right of the text; in portrait it scales with the aspect ratio and moves to the top third.
- Lenis is synced with ScrollTrigger on a single `gsap.ticker` loop, which also renders the scene. The hero uses CSS `position: sticky` in a 320vh section (260vh on mobile).

## Performance and accessibility

- `pixelRatio` capped at 2 (1.5 on mobile). 18k particles on desktop, 9k on mobile and 6k on devices with ≤4 CPU cores; no textures, all animation in the vertex shader. Rendering pauses when the hero leaves the viewport or the tab is hidden.
- Tested in headless Chromium with software GL (SwiftShader) at 390, 1280, 1366×650, 1440 and 1920 px: no console errors, no horizontal overflow, the hero text never touches the header on short screens and the masks do not clip any glyph. SwiftShader renders on the CPU (≈55–60 FPS at 1440 px there), so measure the real FPS on a GPU.
- `prefers-reduced-motion`: no Lenis, no sticky scroll, no marquee; the finished phoenix renders once.
- Static fallback (the phoenix mark) when WebGL is unavailable; the page still works if GSAP fails to load.
- `dispose()` of geometries, materials and the renderer, `ScrollTrigger.kill()` and `lenis.destroy()` on `pagehide`.
- All text is real HTML. The payment switch is a keyboard-accessible radio group, visible focus rings, skip link, keyboard-friendly FAQ.

## Placeholders to fill in

Everything to edit is in [`main.js`](main.js) (`CONFIG`) and [`index.html`](index.html).

| What | Where | Status |
| --- | --- | --- |
| Instagram and direct link | `CONFIG.instagram`, `CONFIG.dm` | Confirmed |
| Address | `CONFIG.address`, CTA, footer, map links | Confirmed |
| Prices from Jan 1st, 2027 | plan cards (`data-dinheiro`, `data-pix`, `data-cartao`), table, FAQ | Confirmed |
| WhatsApp (digits with country and area code) | `CONFIG.whatsapp` | **Pending** (empty = WhatsApp buttons hidden, DM used instead) |
| Opening hours | `CONFIG.hours` | **Pending** |
| Real photos | `assets/fotos/musculacao.jpg`, `funcional.jpg`, `desafio.jpg`, `aulao.jpg`, then `CONFIG.photos = true` | **Pending** |
| Real, authorized testimonials | `.quotes` in `index.html`, then `CONFIG.demo = false` | **Pending** |
| Modality details (class times, Desafio Fênix rules, Mister) | `.mods` and FAQ in `index.html` | To review with the client |

## Structure

```
landing-academia/
├── index.html      # markup, meta/OG tags, import map
├── style.css       # tokens, type system, layout, responsive rules
├── main.js         # CONFIG, Lenis + GSAP/ScrollTrigger, UI, price switch
├── scene.js        # Three.js scene: ash → phoenix particles, embers, halos
├── assets/         # logo, mark, favicon, og-image, previews, fotos/
├── .nojekyll
└── LICENSE
```

## Stack

- [Three.js](https://threejs.org/) 0.170.0 (ES modules via import map)
- [GSAP](https://gsap.com/) 3.12.5 + ScrollTrigger (UMD)
- [Lenis](https://lenis.darkroom.engineering/) 1.1.13 (UMD)
- Google Fonts: Bricolage Grotesque, Archivo

No build step. Everything loads from jsDelivr.

## Run locally

Any static server works (ES modules don't load from `file://`):

```bash
npx serve .
# or
python -m http.server 8000
```

## Deploy on GitHub Pages

1. Push to `main` in the `landing-academia` repository.
2. Settings → Pages → Deploy from a branch → `main` / root.
3. The site is served at `https://wesleymsqt.github.io/landing-academia/` (the OG image uses this absolute URL).

## License

Code under [MIT](LICENSE). The Fênix Academia name, logo and content belong to the client. Design and development by [wm.](https://wesleymsqt.github.io/my-portfolio/)
