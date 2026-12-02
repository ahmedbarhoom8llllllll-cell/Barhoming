# Design — Barhoming

Temporary visual world: **Glazed Cobalt**. The owner will replace identity values in `/admin/settings`; the system is built from tokens so that change stays cheap.

## World

- Scene: a small home-goods counter at dusk — deep petrol/ink surfaces, crisp paper labels, cobalt glaze as the signature material, a single ochre accent for warmth and warnings.
- Light mode. The public hero and login aside are dark ink; product and admin surfaces are paper white. A dark admin theme is tokenised but not the default.
- One accent carries primary actions and selection; ochre is reserved for warnings and warm highlights. Green/red are state colors only.
- Type: Plus Jakarta Sans for Latin, IBM Plex Sans Arabic for Arabic. One family per surface, fixed rem scale, tabular numerals for data.

## Tokens

All color, spacing, radius, depth, motion and type values live in `src/styles/tokens.css` as primitive → semantic → component layers. Components reference `var(--…)`; no per-screen hex literals.

## Component language

- Buttons: 44px minimum height, six/eight-pixel radius, secondary/primary/ghost/danger variants, hover lift of 1px, visible focus ring.
- Inputs: 44px height, full borders, focus halo in primary, labels above, hints and errors directly under the field.
- Tables: dense, zebra-free, subtle hover tint, right-aligned numeric columns, logical-property padding so RTL mirrors correctly.
- Cards: one-pixel border, small offset shadow with soft blur; no colored zero-offset halos and no one-sided accent bars.
- Icons: lucide-react, 1.5–2px stroke, always `aria-hidden` beside visible text, accessible names on icon-only controls.
- Product art: authored SVG still lifes (cup, kettle, teapot, mug, set) drawn in the same stroke language; they are placeholders for owner-uploaded R2 photos.

## Motion

One authored landing moment (hero objects rise into place); admin transitions are 160–240ms state feedback only. `prefers-reduced-motion` disables all of it.

## Direction note

Code-led build. No concept-seed roll was available (no image generation in this environment), so the direction is recorded in the surface briefs with `seed: none (unavailable)`. The build has not been visually verified in a browser because Node/npm is not installed; verification remains open.
