# Repository audit — 16 December 2026

Baseline: `7f616e0`, branch `develop`. Working tree was clean. No AGENTS.md, README, package manifest, test suite, CI workflow or existing framework was present. Created the requested `feature/marketing-website-upgrade` branch.

## Existing architecture and assets

- One 195,230-byte `index.html` containing styling, scripts, portfolio content, navigation, theme toggle, certificate lightbox, project filtering, modal and mailto enquiry.
- Runtime Tailwind CDN, unpinned Marked (unused), Boxicons stylesheet and Google Fonts. No server, database, real form endpoint, booking URL, WhatsApp number or résumé.
- Sections audited: navigation, hero, about, skills/Upwork metrics, certification, 22 project cards, footer/contact and enquiry modal.
- Original CSS perspective portrait tilt, chamfered frame, dossier overlay, card animation and hover effects. No WebGL dependency.
- Assets: portrait, social preview, PromptWars certificate and four unused large placeholder/coming-soon JPEGs. Preserve originals; exclude unused placeholders from build.
- Deployment: root GitHub Pages user site, no custom domain or workflow. Default remote branch is `main`; local working branch was `develop`.

## Findings

- Preserve all 22 apps, original store URLs, published social links, email and PromptWars certificate/verification URL. Existing 20+/22+ figures were inconsistent; display the actual inventory as 22 listed mobile apps, not a newly asserted delivery result.
- Remove 36% Upwork job success, earnings, arbitrary skill percentages and unsourced ratings from marketing UI.
- Artificial random-progress preloader delays meaningful content. Continuous cursor loop, tiny labels, anchors without href, uncaptured modal focus and duplicated marquee text impede performance/accessibility.
- All metadata currently belongs to one page. No sitemap, robots, service pages, case-study routes, blog, privacy policy, 404 or analytics consent.
- Existing form opens mail client; it cannot confirm delivery. Preserve email fallback with accurate status, add optional HTTPS form-provider configuration.
- No testimonials, approved pricing, customer outcomes or specific client responsibilities supplied. Keep testimonials hidden; publish factual project notes and public sources without inventing claims.
- Connected GitHub confirmed public repositories for StadiumPilot AI, LegalLens AI, ClearAir AI, Planora AI and OpenAIGPTiOS. README descriptions are project-authored evidence, not independent award verification. No CarbonIQ URL confirmed. Do not publish hackathon scores or awards from self-evaluation tables.
- Public-site fetch through web tooling was unavailable. External-link status and browser validation are recorded separately in TESTING.md.

## Implementation plan

1. Keep HTML/CSS/JavaScript and GitHub Pages, add a dependency-free static generator with centralized verified content/configuration.
2. Refine blue personal branding, dark/light tokens, original portrait perspective/chamfer concept and native accessible interactions; eliminate runtime libraries.
3. Build service detail pages, sourced portfolio notes, AI lab, engagement/process/FAQ, technical articles and privacy page.
4. Add five-step scope calculator, honest mailto/provider enquiry flow, configurable booking/WhatsApp/résumé and consent-gated analytics.
5. Generate SEO metadata/JSON-LD/sitemap; add validation, browser/accessibility tests, build-only CI and deployment/setup documentation. Do not publish or merge.
