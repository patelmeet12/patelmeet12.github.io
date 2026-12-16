# Validation and measurement

All results apply to the local production build on 16 December 2026. No deployed production audit, live provider receipt, physical device or manual screen-reader certification is claimed.

The subsequent site-wide animation change is documented in [docs/MOTION.md](docs/MOTION.md), with its own motion tests and [measured mobile performance](docs/motion-performance.json). The original Lighthouse JSON reports below remain historical records of the initial upgrade.

Current animated build: **39 browser tests passed** (32 existing plus 7 motion checks), **7 unit tests passed**, build/type checking passed, and static validation checked **822** local links and asset references. Motion checks include pointer-safe pause controls, preference persistence, live reduced-motion changes, section entrances, shared detail routes, reading progress, unsupported-browser fallback and touch-device behavior.

## Reproduce

```sh
npm ci
npm run build
npm run check
npm run test:e2e
```

For Linux browser setup: `npx playwright install --with-deps chromium`. macOS tests use installed Google Chrome. The test runner starts the local server automatically when needed. A restricted execution environment may require approval to bind localhost and launch Chrome; an environment failure is not a passed test.

## Checks

| Check | Result / scope |
| --- | --- |
| Production build | Passed, 24 static pages; clean `dist/`, GitHub Pages folder routes |
| Static validation | Passed, 24 unique titles, 798 internal links/asset references/fragments, 24 parseable JSON-LD documents, one h1 per page, image alt/dimensions, duplicate IDs, safe external anchors and JavaScript syntax |
| JavaScript type check | Passed, TypeScript `checkJs` on browser modules; no TypeScript framework migration |
| Unit tests | 7 passed: approved/unapproved pricing and fallbacks, currency handling, scope summary, encoded email drafts, campaign rejection, preserved projects and unique service metadata |
| Browser tests | 32 passed; includes navigation/theme, mobile menu/Escape, filters/show more, calculator handoff/reset, form steps/consent, mailto honesty, multiple services, provider acceptance/error/timeout, analytics consent/campaign privacy/GPC, native certificate dialog and reduced motion |
| Viewports | 320, 375, 390, 768, 1024, 1440 and 1920 px; dark/light horizontal-overflow checks |
| Automated accessibility | Nine representative routes in both themes, WCAG 2 A/AA, 2.1 AA and 2.2 AA tags via axe. Deferred sections are explicitly rendered for complete scans. Automated results do not establish full WCAG conformance. |
| No JavaScript | All 26 mobile/AI portfolio records and normal content remain available; direct email remains usable |

The browser suite uses mocked HTTPS endpoints for configured provider success, server rejection and timeout. No test sends a real enquiry to Meet or a third-party account. The current production configuration has no provider endpoint, so its honest default is email-draft preparation.

## Lighthouse

Run against `npm run dev`, with other browser tests finished:

```sh
node_modules/.bin/lighthouse http://127.0.0.1:4173 --chrome-flags='--headless' --output=json --output-path=docs/lighthouse-mobile.json --quiet
node_modules/.bin/lighthouse http://127.0.0.1:4173 --chrome-flags='--headless' --preset=desktop --output=json --output-path=docs/lighthouse-desktop.json --quiet
```

The local server compresses text responses. Production compression, caching, hardware, network and provider configuration can change the results. See the JSON reports and docs/DELIVERY.md for measured values. Field INP requires real interaction data; Total Blocking Time is a lab metric, not a claimed INP measurement.

An initial mobile run measured performance 58, LCP 2.4 s and TBT 7,110 ms. Deferring offscreen section layout/paint and adding compressed preview responses brought the measured run to performance 99, LCP 1.7 s and TBT 50 ms, with CLS 0. Accessibility, Best Practices and SEO measured 100 in that run. A later simulated-throttling run measured 68 Performance, LCP 1.7 s and TBT 3,870 ms, while a separate direct DevTools-throttled run measured 99 Performance, LCP 1.7 s and TBT 0 ms. Desktop measured 100 in all categories with LCP 0.4 s and TBT 0 ms. The large simulated blocking-time variation was not conclusively isolated. The reports distinguish methods; do not present the best score as a consistent guarantee. These are observations, not guaranteed production scores.

## External links

`node scripts/check-external.mjs` checks public HTTP reachability and saves docs/external-links.json. The audit checked 46 distinct URLs: 33 returned success, eight older store listings returned 404, three social sites blocked automated checks, and two Apple requests were unconfirmed by the HTTP client. Apple lookup metadata separately confirmed the two unconfirmed app IDs (Fingertips and Formzi).

The eight 404 destinations are preserved in `content/projects.json` and marked `unavailableLinks`; public cards show “listing unavailable” instead of broken clickable links. Apple lookup found no current result for the seven affected iOS IDs in the India and US storefronts. This does not establish worldwide delisting. Restore a link only after the owner verifies a current URL. LinkedIn, Medium and Upwork require manual checks because automated restrictions are not proof that a profile is broken.

## Manual release checks

- Review service wording, original articles, project role descriptions, image permissions and any later testimonials with the owner.
- Confirm actual Pages source branch/settings and verify routes, TLS, canonical URLs, sitemap and 404 after a reviewed deployment.
- Test a real provider enquiry and receipt only after configuring an owner account. Verify its spam protection, data retention and CORS.
- Check actual scheduling/WhatsApp/résumé destinations when configured.
- Review provider privacy settings, masking, disabled Enhanced Measurement and the public privacy page before enabling analytics.
- Test VoiceOver/TalkBack and physical iOS/Android devices; viewport emulation and axe do not cover every assistive-technology interaction.
- Re-run production Lighthouse and inspect field Core Web Vitals after enough real traffic exists.
