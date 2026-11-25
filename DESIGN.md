# BAREEQ design system

**Concept:** *A Digital Playground of Intelligence.* The site is BAREEQ's own universe: one dark space,
lit differently in each "room". Chrome is the material, light is the brand, and every room proves a
capability by letting the visitor use it.

**Sources:** the BAREEQ logo (chrome "B" with iridescent violet sheen + four-point chrome star), the existing
site tokens, the reference folder (liquid chrome, Y2K chrome type, holographic windows, the hand-and-icons
video), the live-3D build guide, and GetLayers AI Studio / Lumora / Creative Studio (viewed live). No UXKIN
comparison was available.

---

## 1. Color

Dark only. No light mode. Contrast checked against `void`.

| Token | Value | Role |
|---|---|---|
| `void` | `#05060F` | Page and 3D sky. The default background everywhere. |
| `midnight` | `#0B0D1F` | Raised rooms, inputs, the phone prototype's frame. |
| `deep` | `#14163A` | Panels and project plates before an image loads. |
| `line` | `rgb(220 224 233 / 0.12)` | Hairlines, dividers, input borders. |
| `text` | `#F4F5FA` | Headings and body text (18:1). |
| `text-muted` | `#A3A8C3` | Secondary text, descriptions (8.6:1). |
| `text-faint` | `#7A7FA3` | Meta, captions, labels only (4.8:1). |
| `chrome` | `#DCE0E9` | **Primary action:** chrome buttons, the logo, 3D metal tint. |
| `electric` | `#536CFF` | **The one UI accent:** focus rings, selected states, active links. |
| `success` | `#3DDC97` | Demo results, form sent. |
| `warning` | `#FFB547` | Demo "waiting" states. |
| `error` | `#FF5A7A` | Form errors. |

**Room lights** are used only as 3D light, glow and the active detail in that room, never as UI chrome:

| Room | Light | Value |
|---|---|---|
| 01 Entrance | violet + electric | `#A66AFF` / `#536CFF` |
| 02 Intelligence | cyan | `#4DE3FF` |
| 03 Creative Lab | iris | `#F18DDB` |
| 04 Smart Experiences | violet | `#A66AFF` |
| 05 Showcase | white chrome (no colour) | `#DCE0E9` |
| 06 Let's Create | full iridescent (all of the above on chrome) | — |

Rules: no purple-to-blue gradient fills on UI; colour comes from light hitting chrome. No gradient text on
headings. Glass (blurred panels) only on the nav and the hero's service window.

## 2. Typography

| Role | Latin | Arabic |
|---|---|---|
| Display (headlines, room titles) | **Syne** 700–800 | **Alexandria** 700 |
| Body, UI, data | **IBM Plex Sans Arabic** 400/500 (covers Latin) | IBM Plex Sans Arabic 400/500 |

Outfit is retired once pages move over (one body family for both scripts).

Scale (Latin; Arabic uses the same sizes with line-height ≥ 1.25 and no negative tracking):

| Token | Size | Line height | Use |
|---|---|---|---|
| `display-xl` | `clamp(3.5rem, 9vw, 9rem)` | 0.92, tracking −0.02em | Hero headline, closing headline |
| `display-l` | `clamp(2.5rem, 5.5vw, 5rem)` | 1.0 | Room titles |
| `h2` | `2.25rem` | 1.15 | Sub-headings, project names |
| `h3` | `1.5rem` | 1.3 | Panel titles |
| `body-l` | `1.25rem` | 1.6 | Lead paragraphs |
| `body` | `1.0625rem` | 1.7 (Arabic 1.85) | Running text, 60–70ch max |
| `small` | `0.875rem` | 1.5 | Captions, chips |
| `micro` | `0.75rem` | 1.4, tracking 0.04em | Demo logs, timestamps (sentence case, never all caps) |

Metallic type is real 3D (chrome text in the closing scene), never CSS gradient text.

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
- **Window (Y2K device, one per room at most):** title bar with an English label and three dots, glass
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
