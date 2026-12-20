# KEVOS® brand guidelines (for agents)

Last updated: 2026-12-20 · Sources: owner's brief of 2026-12-20; `shared/brand/tokens.css` and `src/config/platform.ts`
on main 6c6d69e8 (VERIFIED); commits 5d41037f and a307be21 (supplied KEVOS artwork, Dec 2026).

## Names

| Use | Write |
| --- | --- |
| Registered business | KEVOS & COMPANY |
| Brand, first mention on a page | KEVOS® |
| Products | KEVOS® ERP, KEVOS® Project Management, KEVOS® CAD Automation, KEVOS® Library, KEVOS® Resources |
| Former brand | BIZOMAT (only in technical identifiers and historical records) |

Never put BIZOMAT on customer-facing pages, reports, apps, books, tools or new services.

## Colour and type (single source: `shared/brand/tokens.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--bz-teal-mark` | #3162ff | KEVOS blue (mark and accents) |
| `--bz-teal` | #234ed8 | Primary action and links on light |
| `--bz-navy` | #002581 | Wordmark, inverse panels |
| `--bz-teal-bright` | #92b4ff | Accent on dark |

Headings Oxanium; body Inter Tight; no third-party fonts or scripts. Every page opens in the system theme. Change brand
assets only in `shared/brand/` and run `npm run brand` (`npm run brand:check` in CI). Token names keep the `bz-`
prefix for compatibility.

## Kept legacy identifiers (do not rename without a migration plan)

| Identifier | Why it stays |
| --- | --- |
| Repository names `bizomat-site`, `bizomat-cad` | Links, Actions, pinned sync (`apps/cad-source.json`) |
| CSS tokens `--bz-*`, components `bz-*` | Used across the site and both apps |
| Variables `BIZOMAT_ID_URL`, `BIZOMAT_ID_CLIENT_SECRET`, `BIZOMAT_ID_CLIENTS`, `BIZOMAT_BILLING_LOCK` | Live Worker bindings |
| Fly app `bizomat`, workflow `bizomat-deploy.yml`, secret `FLY_BIZOMAT_TOKEN` | Legacy hosting and rollback |
| R2 `bizomat-downloads`, D1 and KV names with `bizomat`/`workos` | Existing data |
| localStorage key `bizomat-theme` | Users' saved theme |
| Legacy hostnames `bizomat.ai`, `cados.kevos.com` | Integrations (AI connectors, add-ins) registered with them; redirect to KEVOS destinations |

## Legacy URLs

Legitimate bizomat.ai and old kevos.com URLs keep working by redirecting to their equivalent KEVOS destination with path
and query preserved. Check redirects at the public URL before calling them done.
