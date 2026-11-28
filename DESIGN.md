# BAREEQ design system

**Concept:** *A Digital Playground of Intelligence* (عالم بريق). The site is BAREEQ's own universe: one dark space,
lit differently in each "room". Chrome is the material, light is the brand, and every room proves a
capability by letting the visitor use it.

**Sources:** the BAREEQ logo (chrome "B" with iridescent violet sheen + four-point chrome star), the existing
site tokens, the reference folder (liquid chrome, Y2K chrome type, holographic windows, the hand-and-icons
video), the live-3D build guide, and GetLayers AI Studio / Lumora / Creative Studio (viewed live). No UXKIN
comparison was available.

---

## 1. Color — Electric Blue × Liquid Chrome × Y2K Silver

Electric blue is the energy, liquid chrome the material, silver the luxury. Dark only. No green, lime, violet
or pink anywhere; no random multi-colour gradients; cyan only as a rare highlight.

| Token | Value | Role |
|---|---|---|
| `void` | `#07090F` | Deep Space Black: the page. Every home section is transparent over it. |
| `midnight` | `#0B1220` | Midnight Navy: raised surfaces, inputs, the services shelf, step discs. |
| `deep` | `#111C33` | Panels before an image loads. |
| `electric` | `#1677FF` | Electric Blue: the energy beam, focus rings, selected states, glows. |
| `ice` | `#66C7FF` | Ice Blue: highlights, ribbon strands, success states. |
| `cyan` | `#36DFFF` | Cyan Glow: rare accents only. |
| `chrome` | `#C8CDD4` | Chrome Silver: primary buttons, metal tint, chrome type. |
| `text` / platinum | `#F4F6FA` | Platinum White: headings and body text. |
| `text-muted` | `#A9B2C3` | Secondary text. |
| `text-faint` | `#7C879B` | Meta and captions only. |
| `error` / `warning` | `#FF5A7A` / `#FFB547` | Form feedback only. |

Photos are pulled into the palette as an electric-blue duotone (`.photo-tone` + `.photo-tint`).
The logo keeps its original iridescent finish (brand asset, not recoloured).

## 1b. The energy beam

One continuous electric-blue line of light behind the whole home page (`components/beam/EnergyBeam.tsx`),
threaded through measured anchors (`data-beam`), so it stays aligned at every screen size:

- **Hero:** flows behind the headline and wraps the liquid chrome (front arc drawn over the metal).
- **Services:** branches into three lit paths that land on the shelf; one strand leaves again.
- **Showcase:** runs quietly down the gutter.
- **About:** lights the chrome stars (light pools) and passes above the three pillars.
- **How we work:** becomes the timeline through the three step discs.
- **Final CTA:** every path converges on one light source above the headline.

Built from stacked strokes (glow, ribbon strands, core) with travelling light pulses; it draws itself as you
scroll. Reduced motion shows it fully drawn and still. Phones get a thinner beam without side strands.

## 2. Typography

Arabic first, right to left. BAREEQ stays in Latin; every other word on the page is Arabic.

| Role | Family | Why |
|---|---|---|
| Hero headline | **Kufam** 800 | Architectural Kufi forms and distinctive joins (نحـ، تجـ) that echo the blade strokes of the chrome "B". Chosen after comparing Alexandria, Readex Pro, Reem Kufi, Noto Kufi, El Messiri, Lalezar and Blaka at headline size. |
| Section headings | **Alexandria** 700 | Clean geometric Arabic for everything below the hero. |
| Body, UI | **IBM Plex Sans Arabic** 400/500 | Calm, very readable, covers Latin too. |

Scale (Arabic needs line-height ≥ 1.18 for dots and tall letters; never negative tracking):

| Token | Size | Line height | Use |
|---|---|---|---|
| hero | `clamp(2.7rem, 7.2vw, 7.8rem)` | 1.18 | Opening headline only |
| `display-l` | `clamp(2.5rem, 5.5vw, 5rem)` | 1.2 | Room titles |
| `h2` | `2.25rem` | 1.3 | Sub-headings |
| `h3` | `1.5rem` | 1.4 | Panel titles |
| `body-l` | `1.15–1.25rem` | 1.9 | Lead paragraphs |
| `body` | `1.0625rem` | 1.85 | Running text, 60–70 characters max |
| `small` | `0.875rem` | 1.6 | Captions, labels |

Headlines break by meaning, not by width: two lines on wide screens, three on phones
("نحوّل الأفكار / إلى تجارب / استثنائية.").

## 3. Spacing and layout

- 4-based scale: `4 8 12 16 24 32 48 64 96 128 192`.
- Room padding: `clamp(96px, 14vh, 192px)` top and bottom.
- Content width 1280px, 12-column grid, 24px gutters (16px on phones).
- Text column max 34rem. Layouts are asymmetric: text holds one edge, the object holds the other;
  nothing is centred by default except the closing scene.

## 4. Shape and depth

- Radius: `6` inputs and chips · `22` panels, windows, the phone screen · `999` buttons and nav.
  Project plates are square-cornered (editorial).
- Shadows: `lift` `0 30px 70px -30px rgb(0 0 0 / .8)`; `glow` `0 30px 70px -30px color-mix(room light 55%)`.
  Nothing else.

## 5. Components

- **Button, primary:** chrome pill (`chrome` fill, `void` text); hover: light sheen sweeps across;
  focus: 2px `electric` ring, 3px offset; disabled: 40% opacity, no sheen.
- **Button, secondary:** hairline pill (`line` border, `text`); hover: border to `chrome`.
- **Quiet link:** text with underline at 6px offset, `line` colour; hover: underline takes the room light.
- **Input:** `midnight` field, `line` border, radius 6; focus `electric` ring; error text in `error` below.
- **Window (Y2K device, one per room at most):** title bar with a short label (Latin allowed for product names) and three dots, glass
  body. Used for the hero service window and the demo outputs.
- **Project plate:** full-bleed image or live concept render, title in `h2`, a one-line role and year;
  hover tilts the plate and sweeps a chrome reflection. Real work and concepts carry different labels.
- **Nav:** the existing glass pill, fixed. **Footer:** quiet, hairline-topped, verified contacts only.
- No identical card grids anywhere.

## 6. Imagery, icons, 3D

- Icons: one line set on a 48 grid, 2.4–2.8 stroke, round caps (`src/components/three/hero/iconPaths.ts`).
  No emoji.
- 3D is built from code (procedural geometry, PMREM studio lighting, `MeshPhysicalMaterial` chrome),
  per the live-3D guide. No stock 3D models without a confirmed licence.
- Photos only for real work. Concept plates are generated renders, labelled "Concept".

## 7. Motion

- Easing `cubic-bezier(0.16, 1, 0.3, 1)`; UI 200–450ms; scene moves 1–1.6s.
- One orchestrated entrance per room; everything else answers the visitor (pointer, click, scroll).
- Scroll drives the camera, never hijacks it. `prefers-reduced-motion`: still poses, instant switches.

## 8. Opening scene: الفكرة السائلة (the liquid idea)

- One focal object: a ray-marched mass of liquid chrome that leans toward the cursor. Press and hold
  (or scroll) and it crystallises into the BAREEQ four-point star; a glint (بريق) sweeps across it when it locks.
  The object performs the headline: ideas → experiences.
- Built in a single fragment shader on plain WebGL (no three.js on the hero): signed-distance shapes, a
  procedural studio with a horizon line for the chrome read, thin-film iridescence in the brand colours.
- Layering: backdrop light → headline → metal (it may graze the end of the headline) → copy and buttons.
- Fallbacks: no WebGL shows a still chrome form; reduced motion freezes the flow (holding still works).
