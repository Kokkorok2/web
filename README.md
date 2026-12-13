# ITCourses

Online IT Courses Catalog. Lab 3: SCSS, responsive layout, 7-1 architecture.

## Scripts

- `npm run dev` starts the dev server
- `npm run build` builds to `dist`
- `npm run lint` runs ESLint

## Structure

- `index.html`, `courses.html`, `course.html`, `enrollment.html` pages
- `src/partials` EJS partials: head, header, footer, course card
- `src/data/courses.js` data for templates
- `public/images` webp and jpg images for `picture` and `srcset`
- `src/styles` SCSS sources, entry point `main.scss` (imported in `src/js/main.js`)

## Styles (7-1 + BEM)

| Folder | Content |
| --- | --- |
| `abstracts` | variables (tokens, breakpoints), functions (`rem`, `color`, `mix-color`, `tint`, `shade`, `spacing`, `breakpoint`), mixins (`respond`, `flex`, `grid`, `container`, `font`, `heading`, `animate`, ...), custom grid system |
| `base` | reset, typography, accessibility, animations, utilities, print |
| `layout` | container, header, footer, custom grid (`grid-container`, `grid-row`, `grid-col-*`, gutters) |
| `components` | button, form, card, breadcrumbs, lists, facts, review, summary table |
| `pages` | home, courses, course, enrollment |
| `themes` | light and dark theme as CSS custom properties |
| `vendors` | minimal normalize |

Breakpoints are mobile-first: base styles for 360...390px, `tablet` from 768px, `desktop` from 1280px.

Extras: spacing and visibility utilities (`.mt-4`, `.px-tablet-6`, `.hide-mobile`), print styles,
animations (`appear`, `fade`, `slide-up`, `slide-in`) with `prefers-reduced-motion` support,
custom grid mixins with gutters (`grid-container`, `grid-row`, `grid-col`).
