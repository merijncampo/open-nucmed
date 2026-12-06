# OpenNucMed

**An open-source, vendor-neutral knowledge platform for nuclear medicine — for patients, students and clinical teams.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF.svg)](https://vitejs.dev/)
[![WCAG](https://img.shields.io/badge/WCAG-2.2%20AA-1ba17c.svg)](#accessibility)

---

## Why OpenNucMed?

Nuclear medicine combines clinical care, radiochemistry and radiation physics. Yet the information available to patients is usually a static PDF, and realistic training material for students is locked inside expensive, vendor-specific suites.

OpenNucMed closes that gap with one lightweight platform that

- **explains every common procedure in plain Dutch** — tracer, duration, dose, preparation, aftercare;
- **puts radiation exposure in perspective** with reference doses instead of fear;
- **lets students practise on fully synthetic scans** — no patient data, ever;
- **is self-hostable** by any hospital, university or department, under MIT.

> Educational and informational only. It never replaces local protocols or advice from a qualified clinician.

---

## What's inside

### Patient information
| Module | Contents |
| --- | --- |
| **Procedures** | 18 procedures (bone scan → PSMA PET/CT), filterable by category, with tracer, activity, uptake time, indicative effective dose, step-by-step preparation and aftercare. Print-optimised one-pager per procedure. |
| **Therapy** | 8 radionuclide therapies including ¹³¹I, ¹⁷⁷Lu-PSMA, PRRT, ²²³Ra and SIRT: mechanism, indications, safety rules, side effects, follow-up. |
| **Preparation** | Interactive, persisted checklist per procedure (fasting, medication, hydration, clothing, pregnancy). |
| **Radiation safety** | Explainer on ionising radiation plus an interactive dose-perspective chart and scenario-based household rules after diagnostics vs. therapy. |
| **Locations** | Bespoke SVG map of the Netherlands (no map engine, no tiles) with 24 departments, filters by province and type. |
| **Practical / FAQ** | Day-of logistics, 14 answered questions, print support. |

### Academy
| Module | Contents |
| --- | --- |
| **Case library** | Synthetic PET/CT and SPECT cases with hot-spot overlay, hidden findings, teaching points. |
| **Isotope lab** | Interactive decay calculator with live curve, half-life markers and per-nuclide context. |
| **Knowledge quiz** | 8-question quiz with instant, sourced explanations and a scored result. |
| **Curriculum** | Six module tracks with levels, duration and progress. |

### Knowledge base
Isotope reference table (12 nuclides: half-life, emission, energy, production, use) plus a searchable plain-language glossary.

---

## Tech stack

| Concern | Choice | Why |
| --- | --- | --- |
| UI | **React 18 + TypeScript (strict)** | Familiar to clinical contributors; strict mode catches content-shape mistakes. |
| Build | **Vite 5** with a real **Tailwind 3** pipeline | No CDN runtime, no FOUC, hashed assets. |
| Routing | **React Router 7**, one shared route table | Routes drive the router, the prerenderer and the sitemap. |
| Rendering | **SSG**: `vite build` + `react-dom/server` | Every route ships real HTML: per-page `<title>`, OG tags, `<h1>`, JSON-LD. |
| Map | **Custom SVG + mercator projection** | ~9 kB of path data instead of a tile engine; fully keyboard accessible. |
| Imagery | **Procedural SVG scintigram renderer** | No patient data, infinitely sharp, zero network requests. |
| Fonts | **Fontsource** (Inter, Instrument Serif, JetBrains Mono) | Self-hosted, subset, `font-display: swap`. |
| Icons | **lucide-react** | Tree-shaken; only used icons are bundled. |

No analytics, no cookies, no accounts, no third-party runtime dependencies.

---

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # typecheck → bundle → prerender 45 pages → sitemap
npm run preview    # serve dist/client exactly like production
```

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server with HMR. |
| `npm run build` | `tsc --noEmit`, production bundle, static prerender, sitemap. |
| `npm run build:spa` | Bundle only (no prerender) — useful for quick checks. |
| `npm run preview` | Static server with directory-index + SPA fallback. |
| `npm run typecheck` | TypeScript only. |
| `npm run smoke` | Server-renders all 45 routes and asserts that none crash or render empty. |
| `npm run verify` | Structural QA on the prerendered HTML: headings, canonical/OG, JSON-LD, ids, ARIA refs, alt text, layout risks. |
| `npm run check:css` | Confirms every `className` token in `src/` resolves in the compiled CSS. |
| `npm run check:security` | CSP-relevant markup (no inline scripts/styles/handlers), external origins, header drift, secrets, source maps. |
| `npm run sitemap` | Regenerates `sitemap.xml` + `robots.txt` from the route table. |
| `npm run audit:ui` | Dead exports, hardcoded colours, a11y signals, file sizes. |

Generated/maintained assets (all committed, re-runnable):

```bash
node scripts/gen-icons.mjs      # PWA / apple-touch icons (dependency-free PNG encoder)
node scripts/gen-og.mjs         # 1200×630 Open Graph card
node scripts/gen-nl-geo.mjs     # Netherlands SVG outline from world-atlas
npm run sitemap                 # sitemap.xml + robots.txt from the route table
```

---

## Project structure

```text
├── index.html                  # shell (meta, JSON-LD, no-JS fallback)
├── src/
│   ├── main.tsx                # hydration entry
│   ├── App.tsx                 # router wiring (lazy per route)
│   ├── routes.ts               # single route table: pattern, loader, head, sitemap
│   ├── pages/                  # one component per route
│   ├── components/
│   │   ├── layout/             # shell, header, footer, ⌘K palette, logo
│   │   ├── ui/                 # Button, Card, Feedback, Overlay (design system)
│   │   ├── shared/             # PageHeader, Reveal, RelatedLinks, ContactCta
│   │   ├── visual/             # Scintigram renderer, DoseScale
│   │   └── sections/           # home page sections (one file each)
│   ├── content/                # typed clinical content (procedures, therapies, …)
│   ├── lib/                    # types, hooks, decay maths, search, SEO, palette
│   ├── data/nl-geo.ts          # generated Netherlands outline + projection
│   └── styles/global.css       # design tokens + component classes
├── scripts/                    # prerender, smoke test, audits, asset generators
└── public/                     # icons, OG image, manifest, robots, sitemap, _headers
```

Supporting files: `SECURITY.md` (responsible disclosure), `.github/workflows/` (build +
OpenSSF Scorecard), `.github/ISSUE_TEMPLATE/` (bug, medical content error, contact links),
`.github/dependabot.yml` (weekly dependency + monthly Actions updates),
`OPNIEUW_OPBOUWEN.md` (design decisions and delivery notes, Dutch).

---

## Design system

- **Colour tokens** in `tailwind.config.js`: `ink` (neutral), `jade` (clinical accent), `cobalt` (information), `ember` (alerts), `sand` (warnings), `global` (paper surfaces). All text pairings are contrast-audited (`scripts/contrast.mjs`).
- **Type**: Instrument Serif for editorial display, Inter for UI, JetBrains Mono for data/labels.
- **Components** live in `src/components/ui` and are styled with `@layer components` classes (`.card`, `.btn-primary`, `.chip`, `.field`, `.skeleton`) so markup stays readable.
- **Motion** is subtle and short, and everything collapses under `prefers-reduced-motion`.

### Accessibility

- Semantic landmarks, one `<h1>` per page, logical heading order.
- Visible `:focus-visible` ring on every interactive element; skip-to-content link.
- Dialogs and sheets: portal, focus trap, `Esc`, scroll lock, labelled.
- Combobox search with full keyboard navigation and ARIA state.
- Decorative SVG marked `aria-hidden`; meaningful SVG labelled.
- `prefers-reduced-motion` honoured globally.
- Contrast targets verified for body text (4.5:1) and large text/UI (3:1).

---

## Extending the content

All clinical content is typed in `src/content/`:

```ts
// src/content/procedures.ts
export const PROCEDURES: Procedure[] = [
  {
    slug: 'botscan',
    title: 'Botscan',
    /* … */
  },
];
```

Add an entry and it appears automatically in:
the procedures index, the preparation checklist, search, the sitemap, and — if the slug has a detail page — the prerendered HTML. TypeScript will flag any missing required field.

To add a **page**, create the component in `src/pages`, add one entry to `src/routes.ts`, then register the lazy route in `src/App.tsx`.

---

## Deployment

`npm run build` produces a fully static `dist/client/`:

- **Netlify / Vercel / Cloudflare Pages** — build command `npm run build`, publish directory `dist/client`.
- **GitHub Pages / sub-path** — works out of the box: bundle URLs are root-absolute, public files are route-relative.
- **Docker / nginx** — serve `dist/client`; unknown paths should fall back to `/index.html` (`try_files $uri $uri/ /index.html;`).

Set the canonical origin in `src/content/site.ts` (`SITE.url`) before deploying to a real domain.

### Security headers

Security headers ship with the repo, not as an afterthought:

| File | Used by |
| --- | --- |
| [`public/_headers`](public/_headers) | Netlify, Cloudflare Pages (and copied into the build) |
| [`vercel.json`](vercel.json) | Vercel |
| [`scripts/serve-dist.mjs`](scripts/serve-dist.mjs) | local preview and self-hosting |

The policy is deliberately strict: `default-src 'self'`, **no `unsafe-inline` for scripts or
styles**, `object-src 'none'`, `frame-ancestors 'none'`, HSTS with preload, `nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin` and a `Permissions-Policy` that closes
camera, microphone and geolocation. That is only possible because the site has **no inline
script/style blocks, no `on*` handlers and no third-party requests** — `npm run check:security`
enforces exactly that on every build. The preview server omits `frame-ancestors` on purpose:
the in-editor preview runs inside an iframe.

For nginx, the equivalent, next to `try_files $uri $uri/ /index.html;`:

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self'; style-src-attr 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests" always;
add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;
```

### Continuous integration

Every push and pull request to `main` runs `npm ci` → build → `verify` → `check:css` →
`check:security` → `smoke` → `npm audit --omit=dev --audit-level=high`, with
`permissions: contents: read` and `persist-credentials: false` (least privilege).
`scorecard.yml` publishes an OpenSSF supply-chain score weekly.

---

## Roadmap

- [x] Design system, prerendering, sitemap, accessibility pass
- [x] Synthetic case library, isotope lab, quiz
- [x] Interactive preparation checklist and hospital map
- [ ] i18n: extract copy into translation files (NL/EN/DE)
- [ ] Hotlab labelling simulator and PACS-style viewport grid
- [ ] Automated content tests (schema + clinical checklist)
- [ ] One-click deploy templates (GitHub Pages, Netlify, Docker)

---

## Contributing

We welcome contributions from both clinical and technical backgrounds:

- **Technologists, physicians, physicists** — review clinical accuracy, propose cases, correct doses and safety advice.
- **Translators** — help localise patient-facing content.
- **Developers and designers** — accessibility, tests, performance, new interactive modules.

Please open an issue before larger changes. Content changes should always cite a source and, where relevant, mention local protocol variation.

Use the issue forms: **Bug**, **Medische of inhoudelijke fout** (gets priority), or the
private security link. Please never put personal or patient data in an issue — see
[`SECURITY.md`](SECURITY.md) for the full policy and [`CONTRIBUTING.md`](CONTRIBUTING.md)
for the workflow.

---

## License

MIT — see [LICENSE](LICENSE). The clinical content is released under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/): reuse it, but credit OpenNucMed and
keep the medical disclaimer intact.
