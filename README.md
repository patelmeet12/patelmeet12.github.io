# Meet Patel — mobile development portfolio

A premium, static marketing website for Meet Patel, Senior iOS, Flutter & Mobile App Developer in Ahmedabad, India. Built on the existing HTML/CSS/JavaScript site and compatible with GitHub Pages. No frontend framework, production npm dependency, API key or server is required.

## Local development

Use Node.js 22 or newer:

```sh
npm ci
npm run build
npm run dev
```

Open `http://127.0.0.1:4173`. The preview serves `dist/`; rebuild after source changes and reload. It binds only to localhost and compresses text responses. On macOS, browser tests use installed Google Chrome. On Linux, run `npx playwright install --with-deps chromium` once.

```sh
npm run check       # Static checks, JavaScript type checking and unit tests
npm run test:e2e    # Browser behavior, viewport and automated accessibility checks
```

## Architecture

| Location | Purpose |
| --- | --- |
| `content/site.mjs` | Identity, contact/configuration, services, stack, AI lab, process, FAQ, testimonials and approved pricing |
| `content/projects.json` | All 22 original mobile project records and their original store links |
| `content/case-studies.mjs` | Public-source descriptions for three featured applications |
| `content/articles.mjs` | Original articles, categories and reference links |
| `scripts/templates.mjs` | Reusable static HTML layouts, sections, cards, metadata and JSON-LD |
| `assets/css/style.css` | Shared tokens, dark/light themes, responsive layouts and reduced-motion rules |
| `assets/css/motion.css`, `assets/js/motion.js` | Shared scroll reveals, staggered entrances, interaction effects, reading progress and saved animation controls |
| `assets/js/model.js` | Pure estimate, campaign and email-draft logic |
| `assets/js/app.js` | Navigation, filters, form steps, calculator, consent, analytics and portrait interaction |
| `scripts/build.mjs` | Generates indexable pages, optimizes original portrait/certificate, creates a clean deployable `dist/` |
| `scripts/check.mjs` | Local links/assets/fragments, metadata, unique IDs, structured-data syntax, image attributes and JS syntax |
| `tests/` | Node unit tests and Playwright browser tests |
| `docs/` | Audit, asset provenance, measured reports and generated file inventory |

The build writes generated HTML to the repository root **and** to `dist/`, preserving compatibility with existing branch/root GitHub Pages hosting. Edit source data/templates and rebuild; do not hand-edit generated HTML. `dist/`, dependencies and browser reports are ignored. Original image files remain unchanged. Unused placeholder images are excluded from `dist/`.

## Content management

- **Services:** add a unique slug, description, technologies, real deliverables and supporting work to `services` in `content/site.mjs`. The build creates the page, metadata, internal links and sitemap entry.
- **Mobile projects:** add a record to `content/projects.json`. Use an original, verified store URL and a technology supported by actual experience. Domain/platform fields determine filters. The portfolio count derives from this file.
- **Case studies:** add approved factual material to `content/case-studies.mjs`. Individual responsibilities, implementation specifics, customer results and private architecture require owner-approved evidence. Do not infer authorship from an app listing.
- **Screenshots:** optimized WebP files are in `assets/projects/`; source URLs, original dimensions and publisher attribution are in `docs/asset-sources.json`. Add an asset record with `slug`, `index`, `path`, `width` and `height`. Keep the original source and permission context recorded.
- **AI lab:** add only verified projects to `aiProjects`. Repository-authored descriptions do not independently verify awards or outcomes. CarbonIQ is withheld until its source is supplied.
- **Testimonials:** the empty array hides the entire section. Add only authorized feedback with `name`, `company`, `designation`, `feedback`, and a verifiable `source`; `rating` and `project` are optional. Never invent ratings.
- **Blog:** add original sections and reference links to `content/articles.mjs`; update publication dates in the template when publishing new articles. Topic labels do not create empty category pages.

## Integrations

Edit the public configuration in `content/site.mjs`, then rebuild. It supports a public form endpoint, HTTPS booking/WhatsApp URLs, a real résumé asset, GA4 **or** GTM, Clarity, Google/Bing verification and approved currency-specific pricing. Never put private credentials in this file. Missing integrations remain hidden or use an honest email/custom-quote fallback.

See [MARKETING.md](MARKETING.md), [SEO.md](SEO.md), [DEPLOYMENT.md](DEPLOYMENT.md), [TESTING.md](TESTING.md), [docs/AUDIT.md](docs/AUDIT.md) and [docs/DELIVERY.md](docs/DELIVERY.md) for setup, evidence and remaining configuration.

Site-wide motion is documented in [docs/MOTION.md](docs/MOTION.md). The Privacy page’s “Pause animations” control saves a device preference. System reduced motion always takes priority; page content remains available without scripts.
