<!-- # Nimara UI-only Storefront (demo.nimara.store replica)

Frontend-only React + Vite + Tailwind replica of https://demo.nimara.store/. No backend, auth, or payments.

```bash
npm install
npm run dev      # development
npm run build && npm run preview
```
Node 20+.

## What matches the live site
Design tokens, radius, breakpoints (xs 360 / sm 720 / md 960 / lg 1140 / xl 1440), container, Aspekta font (self-hosted in `public/fonts`),
and the light/dark palettes are copied from the open-source repo (mirumee/nimara-ecommerce): `tailwind.config.ts`, `src/styles.css`.

- Theme: `class="dark"` on `<html>`, system default, persisted in `localStorage`, preload script in `index.html` (no flash).
- Loading: every route change shows the same skeleton layouts as the real `loading.tsx` files, then fades the page in.
- Pages: Home, Category (`#/categories/music`), Search (`#/search?q=`), Product (`#/products/<slug>`), Cart (`#/cart`).
- Header (sticky, debounced search combobox, theme toggle, bag badge), mobile side sheet + top search sheet, footer, cookie banner, toasts, newsletter.

## Data
`src/data/products.ts`. Real media URLs are used for the hero and the Abstract Tshirt gallery; other products use generated
placeholder artwork (swap in your image URLs). The two **Gear** items are mock data.

## Not included (backend-driven in the original)
Mega-menu dropdowns, filters drawer, pagination, sign-in/account, checkout, locale modal. Cart/state is in-memory React state.
See `NOTICE.md` and `LICENSE` (original repo license). Aspekta font: SIL OFL 1.1. -->
## ENTOTO - Entoto Store-Front