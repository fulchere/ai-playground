---
name: forgekit-taste
description: ForgeKit visual taste — quiet dark developer-tool UI. Use when building or reviewing any ForgeKit page, component, or layout. Encodes tokens, forbidden patterns, and component recipes so output does not regress to AI slop.
---

# ForgeKit Taste

Quiet developer-tool aesthetic. Dark ink canvas, orange accent, IBM Plex, hairline borders, product-as-hero. Motion is restrained and frequency-gated.

## Personality

Three adjectives: **dense, calm, tool-first**.

ForgeKit is a utility API product (screenshots, PDFs, OG images, QR, JSON). It is not a marketing agency site. Hierarchy comes from size + mute, not chrome.

## Color tokens

| Token | Value | Use |
| --- | --- | --- |
| `--color-background` | `#07080a` | Canvas (Raycast) |
| `--color-foreground` | `#f7f8f8` | Primary text |
| `--color-muted` | `#8a8a93` | Secondary text |
| `--color-border` | `#242728` | Hairlines |
| `--color-card` | `#0d0d0d` | Elevated surface |
| `--color-surface-raised` | `#101111` | Raised panels |
| `--color-accent` | `#f97316` | **1px ticks & dots only** — not button fills |
| `--color-accent-hover` | `#ea580c` | Hover on accent |
| `--color-accent-muted` | `#431407` | Accent tint backgrounds |

Depth = surface ladder + 1px borders. **No drop shadows** on panels. Orange accent is a **1px tick or dot** (Linear-style), not a CTA fill — primary buttons use `.btn-primary` (white fill + inset orange tick).

## Typography

| Role | Face | Size | Weight | Tracking |
| --- | --- | --- | --- | --- |
| Display H1 | IBM Plex Sans | 36–44px | 600 | `-0.02em` |
| Section H2 | IBM Plex Sans | 22–24px | 600 | `-0.012em` |
| Body | IBM Plex Sans | 15px | 400 | `0` |
| UI / nav / buttons | IBM Plex Sans | 13–14px | 500 | `0` |
| Endpoints / code | IBM Plex Mono | 11–13px | 400 | `0` |

- Prose max-width: **65ch / ~692px**.
- Tool workspace can be wider (`max-w-4xl`–`max-w-6xl`).
- `tabular-nums` on prices, dimensions, counters.
- Use `…` not `...` in UI copy.
- Bold for UI emphasis; italic only in prose citations.

## Radius

| Element | Radius |
| --- | --- |
| Controls (button, input) | `6px` (`rounded-md`) |
| Panels / workspaces | `0` (square, hairline border) |
| Pills (only when needed) | `9999px` |

**Forbidden:** `rounded-xl`, `rounded-2xl` as default card radius.

## Motion tokens

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--duration-press: 160ms;
--duration-popover: 180ms;
```

| Element | Duration |
| --- | --- |
| Button press | 100–160ms |
| Popovers / dropdowns | 150–200ms |
| Modals / drawers | 200–500ms |

UI animations stay **under 300ms**. Never `ease-in` on UI. Never `scale(0)` — start from `scale(0.95–0.97)` + opacity.

## Forbidden patterns

Delete on sight:

- Geist, Inter, Plus Jakarta, Space Grotesk as primary UI face
- shadcn zinc hexes (`#09090b`, `#18181b`, `#27272a`) — use ForgeKit ink palette
- Purple/indigo gradients, glassmorphism, mesh/aurora backgrounds
- Two-CTA heroes (primary + outline secondary)
- 6× icon+title+blurb feature grids
- Boxed TL;DR callout cards — use a dek line under the title
- Letter-in-a-square logos
- `transition: all`
- Motion `x`/`y`/`scale` shorthands (use full `transform` string)
- `rounded-xl` / `rounded-2xl` on panels
- `shadow-xl`, colored glows on CTAs
- Green-dot status pills
- Generic copy: Supercharge, Unlock, Seamless, Trusted by
- Animation on keyboard / 100+/day actions
- Scroll-reveal on every section
- Idle loop animations (blinking cursors, floating orbs)

## Component recipes

### Button

Primary actions use `.btn-primary` — white fill, dark text, **inset 1px orange tick** on the left. Not orange fills.

```css
.btn-primary {
  background: var(--color-foreground);
  color: var(--color-background);
  box-shadow: inset 1px 0 0 var(--color-accent);
}
```

Secondary: `border border-border` only. Links may use `text-accent` sparingly.

### Popover / dropdown

```css
transform-origin: top left; /* or var(--transform-origin) with Base UI */
/* enter: opacity 0 + scale(0.97) → settled */
transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out);
```

Modals stay `transform-origin: center`.

### Tool workspace

- Form + result in a **hairline-bordered panel**, not a floating card.
- No nested `max-w-4xl` when inside a content shell.
- Result panel enters with opacity + `scale(0.97)`, 180ms ease-out.

### Hero

- One primary CTA using `.btn-primary` (white fill + 1px orange tick).
- Secondary action is a **text link**, not a second button.
- **Live screenshot capture** via demo API (`HeroLiveCapture`); skeleton fallback if capture fails.

### Social proof

- One quote or mono stats line — never a 3-up identical card grid.

## Review format

When reviewing UI, use a Before/After table:

| Before | After | Why |
| --- | --- | --- |
| `rounded-xl border bg-card p-6` | `border border-border bg-card p-6` (no radius) | Panels are workspaces, not cards |
| Two CTAs in hero | One CTA + text link | Template hero pattern |
| Geist Sans | IBM Plex Sans | Default AI typeface |

## References

Steal structure from: Linear (surface ladder), Squoosh (tool-as-page), Sonner (6px controls, press scale), Raycast (hairline dark).

Motion bar: see `emil-design-eng`, `animate`, `review-animations` skills in `.agents/skills/`.
