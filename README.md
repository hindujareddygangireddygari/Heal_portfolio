# Hinduja Reddy Gangireddygari — Portfolio

Personal portfolio site for a Product Designer working in Automotive HMI, AI-assisted UX
and digital product design.

## Structure

```
index.html                     # the portfolio site
assets/css/style.css           # design tokens, light/dark themes, components
assets/js/main.js              # all interactions (no dependencies)
heal_portfolio_2026_final.html # earlier Heal case-study page
index.html.html                # earlier Heal case-study page
```

## What's in it

- **Light & dark mode** — token-driven palettes (warm neutral + sage/clay accents), respects
  `prefers-color-scheme` on first visit, remembers the choice in `localStorage`, and sets the
  theme before first paint so there's no flash.
- **3D & motion** — CSS 3D hero scene (rotating glass cube, orbit rings, glossy spheres, a
  floating HMI cluster card with a live gauge), mouse-parallax, per-card 3D tilt with a
  cursor-tracking glow, magnetic buttons, custom cursor, canvas particle field, scroll-linked
  progress and reveals.
- **Card flows** — work cards open the live case studies; the design process is an
  eleven-card horizontal flow driven by vertical scroll (falls back to a vertical list on
  small screens).
- **Zero dependencies** — no build step, no CDN, no framework. Fonts come from Google Fonts;
  everything else is local. Drop the folder on any static host.

## Running it

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
```

## Accessibility & performance notes

- Full `prefers-reduced-motion` support: animations, the sticky horizontal flow and the
  particle canvas all stand down.
- Keyboard focus styles, semantic landmarks, `aria-label`s on icon-only controls.
- Custom cursor, tilt and magnetic effects are disabled on coarse-pointer (touch) devices.
