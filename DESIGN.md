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

The home page has its own light, the ribbon (below). Every other page has the beam; `beam/SiteLight.tsx` picks.

- One fixed WebGL canvas behind the page (plain WebGL, no three.js): ~48 hair-thin strands (26 on phones)
  weaving around a sweeping S-shaped centre line, a soft electric glow, a platinum core and drifting sparks.
- It drifts at a third of the scroll speed and leans slightly toward the cursor. Brightest in the opening
  screen (where it holds the left half, away from the Arabic text), calmer behind reading content, lifting
  again at the end of the page.
- Renders below native resolution and steps down on slow frames; pauses in hidden tabs; reduced motion shows
  a still frame; no WebGL shows a CSS version (`.beam-fallback`).

### The ribbon (home page: `beam/ribbon.ts`, `beam/RibbonBeam.tsx`)

- Strands of light that run down the whole page and end in the big star before the footer. `RibbonBeam` lays the
  route over the real places of the sections: few, wide bends, and it only ever goes down.
- What is ahead of the visitor is faint; the light follows the scroll, and the star lights up when it arrives. On the
  opening screen it is already lit. `FAINT` and `FULL` in `ribbon.ts` set how bright it is: keep it easy on the eyes.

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
- **Opening (`hero/core/`):** the logo's star and B switch on a board with the things Bareeq makes. three.js loads when
  the page is quiet, so the words never wait for it. Without WebGL it is a picture; with reduced motion it stands still.
- **Services (`services/stage/`):** one service at a time on a dark mirror floor. It changes by itself every 4 seconds
  (9 after the visitor picks one), and stops while the text is pointed at, off screen and under reduced motion.
- **Keep it quick:** heavy work is cut into steps with `rest()` between them (`hero/rest.ts`), and nothing is drawn off
  screen. The logo's shape is packed: run `scripts/art/mark.py`, then `scripts/art/pack-mark.py`.
- Motion: CSS entrance for the hero (plays before hydration); headings rise word by word (visibility is
  watched on the whole heading); a light sweep on buttons; reduced motion respected everywhere.
