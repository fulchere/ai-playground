# Visual taste restyle (Quiet developer-tool)

**Shipped:** 2026-08-26  
**Direction:** Dark ink canvas, IBM Plex, orange accent kept, hairline borders, product-in-hero, one CTA.

## What changed

### Design system
- Replaced Geist with **IBM Plex Sans + IBM Plex Mono** ([`src/app/layout.tsx`](../src/app/layout.tsx))
- New ink palette in [`src/app/globals.css`](../src/app/globals.css): Raycast `#07080a` canvas, `#0d0d0d` surface, `#242728` hairlines
- Motion tokens: `--ease-out`, `--duration-press`, `--duration-popover`
- Added `.tool-workspace`, `.pressable`, `.tool-workspace-enter` utilities

### Agent skill
- [`.agents/skills/forgekit-taste/SKILL.md`](../../.agents/skills/forgekit-taste/SKILL.md) - tokens, forbidden patterns, component recipes

### Chrome & marketing
- Header: wordmark only (no letter badge), origin-aware tools menu (`scale(0.97)` + opacity)
- Hero: one CTA (`.btn-primary` tick style) + docs as text link; **live screenshot capture** via demo API
- Testimonials: single quote with border-l, not 3-card grid
- Pricing: CSS press states, `tabular-nums`

### Shells (site-wide via shared components)
- `ToolContentShell`: TL;DR → dek line; tabbed code examples
- `ToolShell`: embedded mode (no double padding); hairline workspace; Sonner on copy
- `PageShell`, `ComparisonCta`, `LiveApiDemo`, `ApiPlayground`, `RelatedPages`, `FreshnessBadge`
- `BadgeLandingClient`: one CTA + text link demo

### Motion audit (Before → After)

| Before | After | Why |
| --- | --- | --- |
| `EASE_OUT = [0.25, 0.1, 0.25, 1]` | `[0.23, 1, 0.32, 1]` | Strong custom ease-out per Emil |
| Motion `y: 4` shorthands | `transform: "translateY(4px)"` | Hardware-accelerated transforms |
| `transition: all` on dashboard bar | `transition-[width]` | Only animate intended property |
| Blinking terminal cursor loop | Removed | Idle oscillation reads as slop |
| Header menu `y: 4` | origin-aware `scale(0.97)` | Spatial consistency from trigger |
| Silent clipboard copy | Sonner toast | Feedback on copy actions |
| Global spring `bounce: 0.05` | `duration: 0.25, ease: EASE_OUT` | Crisp dev-tool personality |

## Verification

```bash
npm run typecheck   # pass
npm run build       # pass (1508 static pages)
```

Browser (dev server):
- `/` - single “Get API key” CTA, product frame hero, structural tools grid
- `/tools/screenshot` - `tool-workspace`, tabbed code examples, no boxed TL;DR
- `/comparisons/puppeteer-vs-forgekit` - 200 OK
- `/login` - 200 OK, inherits tokens

## Not in scope (unchanged)
- Light mode palette
- Email templates / OG image art
- Full dashboard redesign (tokens + `transition-[width]` only)

## Second pass (2026-08-26)

- Canvas → Raycast `#07080a`, hairlines `#242728`, surface ladder `#0d0d0d` / `#101111`
- Orange accent → **1px inset tick** on `.btn-primary` (Linear-style), not orange CTA fills
- Hero → live screenshot of `example.com` at 1280×720 via [`HeroLiveCapture`](../src/components/home/HeroLiveCapture.tsx) + shared [`demo-screenshot.ts`](../src/lib/demo-screenshot.ts)

## Third pass (2026-08-29)

- Replaced **IBM Plex Sans + IBM Plex Mono** with **Source Sans 3 + Source Code Pro** ([`src/app/layout.tsx`](../src/app/layout.tsx))
- Added `.ui-label` utility in [`src/app/globals.css`](../src/app/globals.css) for section/table labels
- Removed mono + uppercase + wide tracking from UI labels across admin shell, growth dashboards, pricing, and related pages — mono reserved for code, URLs, IDs, and tabular data
- Updated [`.agents/skills/forgekit-taste/SKILL.md`](../../.agents/skills/forgekit-taste/SKILL.md) typography rules
