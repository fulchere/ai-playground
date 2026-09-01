# ForgeKit design system

Derived from shipped marketing, docs, tools, and dashboard surfaces.

## Positioning

- **Audience:** Developers and agent builders integrating utility APIs (screenshots, PDFs, OG, QR).
- **Tone:** Direct, technical, evidence-backed. No fake social proof or inflated metrics.
- **Layout:** Structural panels and tables over floating card grids. One primary CTA per hero.

## Color

| Token | Value | Use |
|-------|-------|-----|
| `background` | `#140400` | Page canvas |
| `foreground` | `#fffbf5` | Primary text |
| `muted` | `#b8967a` | Secondary copy, labels |
| `border` | `#5c3a20` | Panels, tables, inputs |
| `card` | `#1a0800` | Raised surfaces |
| `accent` | `#ff4801` | CTAs, focus rings, progress line |

Accent is used sparingly: primary buttons, links on hover, scroll progress, meter fills. Not for decorative gradients or glass effects.

## Typography

- **Sans:** Source Sans 3 (`--font-source-sans`), 15px body, `leading-relaxed` on marketing copy.
- **Mono:** Source Code Pro for endpoints, keys, code blocks, numeric data.
- **Headings:** `font-semibold`, negative tracking on display sizes (`-0.02em` hero, `-0.012em` section).
- **Section titles:** `text-2xl` on homepage sections; `text-xl` in docs/tools.

## Spacing & layout

- **Max width:** `max-w-6xl` marketing, `max-w-4xl` docs/tools/account.
- **Section rhythm:** `py-16`–`py-20` vertical padding; `mt-8`–`mt-12` between blocks.
- **Grid:** Prefer tables or single-column stacks; avoid 3×2 feature card grids on homepage.

## Components

- **`.btn-primary`:** Accent fill, no gradient. Single hero CTA.
- **`.tool-workspace`:** Bordered card for playgrounds; form + result in one panel.
- **`.structural-panel`:** Hero browser chrome, no blur/glass header.
- **Header:** Solid background, mobile menu, Tools dropdown with keyboard support.
- **ForgeMark:** Abstract tick + bars, not letter-in-square logo.

## Motion

- **Allowed:** Short ease-out fades on hero load; spring number count; 1px scroll progress under header.
- **Avoid:** Scroll-reveal stagger grids, infinite opacity pulses, keyboard-driven tier animations, stacked hero overlays (wireframe, spotlight, dot grid).

## Accessibility

- Skip link to `#main-content`, `scroll-padding-top` for hash nav.
- Focus-visible rings on links and controls (`ring-accent`).
- Tablists with `role="tab"` / `role="tabpanel"` in docs and code examples.
- `aria-current="page"` on breadcrumb terminus; `role="alert"` on form and quota errors.

## Auth surfaces (`/signup`, `/login`)

- **Layout:** `AuthShell` — `max-w-md` centered card, `border-border bg-card`, `p-6 sm:p-8`
- **Hierarchy:** Email form primary (full-width accent button); `AuthDivider` "or"; GitHub outline secondary
- **Signup (Persuade):** `AuthTrustSignals` below email CTA; `AuthLegalFooter` with Terms/Privacy
- **Login (Operate):** No trust signals; subtitle focuses on dashboard access
- **a11y:** `role="alert"` on errors; `aria-busy` on submitting forms; `autoComplete="email"`; touch targets ≥44px via full-width buttons
- **Errors:** Mapped query codes via `AUTH_ERROR_MESSAGES` (`expired`, `invalid_link`, `rate_limit`)

## pSEO & trust

- Seed/catalog data labeled honestly (no “detected” or “measured” without evidence).
- Screenshot pages `noIndex` when no real asset exists.
- No fabricated testimonials.
