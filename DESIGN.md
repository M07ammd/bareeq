# BAREEQ design system — Y2K Chrome

**Concept:** deep space, an ice-blue fiber-optic beam running behind every page, chrome lettering, glossy
chrome controls and glass "windows" with Y2K title bars. The content (Arabic, RTL) never changes; the
design carries the identity.

Sources: the BAREEQ logo (chrome B and four-point star), the Y2K references in `Referance/` (chrome type,
HUD panels, glass windows), and the GetLayers Relay template's light beam, rebuilt from scratch in ice blue.

---

## 1. Color

| Token | Value | Role |
|---|---|---|
| `void` | `#07090F` | Deep Space Black: the page and the beam's sky. |
| `midnight` | `#0B1220` | Midnight Navy: window bodies, inputs. |
| `deep` | `#111C33` | Window gradients, placeholder art. |
| `electric` | `#1677FF` | Electric Blue: the beam's outer glow, selected states, icon strokes. |
| `ice` | `#66C7FF` | Ice Blue: the beam itself, focus rings, small accents, taglines. |
| `cyan` | `#36DFFF` | Cyan Glow: a few beam strands only. |
| `chrome` | `#C8CDD4` | Chrome Silver: buttons, discs, lettering, edges. |
| `platinum` / `text` | `#F4F6FA` | Platinum White: body text, the beam's hot core. |
| `text-muted` / `text-faint` | `#A9B2C3` / `#7C879B` | Secondary text / captions. |
| `error` / `warning` | `#FF5A7A` / `#FFB547` | Form feedback only. |

No green, lime, violet or pink. Photos become an electric-blue duotone. Every section is transparent so the
beam shows through; reading text carries a soft dark halo so it stays legible over the beam.

## 2. Typography

| Role | Family |
|---|---|
| Arabic display (all headings) | **Kufam** 700/800, set in chrome (`.chrome-text`) |
| Body, UI | **IBM Plex Sans Arabic** 400/500 |
| Short Latin labels (VOL. 01, service names in English, window titles) | **Michroma**, uppercase, tracked (`.label`) |

Hero `clamp(3rem, 9vw, 9.6rem)` · section titles `2.1rem → 3.4rem` · body `1.0625rem / 1.85–1.95`.

## 3. The beam (`components/beam/FiberBeam.tsx`, `fiberShader.ts`)

- One fixed WebGL canvas behind every page (plain WebGL, no three.js): ~48 hair-thin strands (26 on phones)
  weaving around a sweeping S-shaped centre line, a soft electric glow, a platinum core and drifting sparks.
- It drifts at a third of the scroll speed and leans slightly toward the cursor. Brightest in the opening
  screen (where it holds the left half, away from the Arabic text), calmer behind reading content, lifting
  again at the end of the page.
- Renders below native resolution and steps down on slow frames; pauses in hidden tabs; reduced motion shows
  a still frame; no WebGL shows a CSS version (`.beam-fallback`).

## 4. Components (all in `globals.css`, inside `@layer components` so Tailwind utilities can override them)

- **`.chrome-text`** chrome lettering: bright sky, hard horizon line, dark ground, ice bounce.
- **`.btn-chrome`** glossy chrome pill (primary) · **`.btn-glass`** glass pill with a chrome edge (secondary).
  Both get a sweep of light on hover.
- **`.win` + `.win-bar`** the Y2K window: glass body, chrome edge, title bar with a Latin label and three
  chrome dots (`ui/Window.tsx`). Used for cards, the services explorer, the form, the footer, the 404.
- **`.chrome-disc`** polished disc for icons and step numbers. **`.chip`** small ice-outlined tag.
- **Y2K details:** `.hud-frame` crosshair corners, `.barcode`, `.rule` chrome divider, `ChromeSparkle`
  four-point chrome star. Used sparingly.

## 5. Layout and motion

- Sections: `.section` (vertical rhythm `clamp(5.5rem, 12vh, 9rem)`), content max 72–80rem, RTL first.
- The services are a "service explorer" window: list grouped by category + detail pane (no 3D on the home
  page, which keeps its first load around 175 kB).
- Motion: CSS entrance for the hero (plays before hydration); headings rise word by word (visibility is
  watched on the whole heading); a light sweep on buttons; reduced motion respected everywhere.
