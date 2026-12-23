# SEO and content

## Implemented

- 24 static HTML documents (23 indexable pages): home, eight services, three mobile project records, four AI projects, blog index, five articles, privacy and custom 404.
- Unique titles/descriptions, self-canonical URLs, semantic landmarks, single h1, hierarchical headings, image dimensions/alt, internal links and breadcrumbs.
- Open Graph and Twitter/X summary cards using the existing 1200×630 preview asset.
- Home Person/WebSite/ProfilePage, service Service, article BlogPosting and detail-page BreadcrumbList JSON-LD. No fabricated reviews, offices, prices or result claims.
- Sitemap excludes the noindexed 404; robots.txt points to the canonical sitemap. Content remains readable without JavaScript; there is no SPA fallback or client-only content route.
- Natural service/location copy for native iOS, SwiftUI, Flutter, MVP development, AI integrations, Firebase/cloud, maintenance and remote collaboration from Ahmedabad.

## Reviewing enquiry performance

Compare consecutive 28-day windows in Search Console, with Web selected. Review clicks and impressions by landing page for the homepage, blog and each service. Separate searches for Meet Patel from searches for an iOS or Flutter developer. A handful of impressions is too little to judge a title change.

In GA4, compare organic landing pages with consultation clicks and accepted enquiries. The public service identifier travels as `content_id` on service enquiry links and on consented `generate_lead` events. Multiple selections use `multiple`. Check actual project fit in Formspree separately. Visitors who decline analytics can still send an enquiry.

## Search Console and Bing

1. After HTTPS is active, add the `https://meetpatel.cv/` URL-prefix property to Google Search Console.
2. Put the provided HTML-tag verification value into `site.verification.google`; for Bing use `site.verification.bing`. Rebuild and deploy before verifying. Never invent a token.
3. Submit `https://meetpatel.cv/sitemap.xml` and inspect the home, a service, a case study and an article.
4. Use the platforms’ rendered-page and structured-data tools after deployment. Local JSON parsing verifies syntax, not search eligibility or indexing.

## Custom domain and base path

`site.url` is an HTTPS origin without a trailing slash. `site.basePath` is empty for the current user site; use `/repository-name` only for a project site. All asset/internal/canonical/sitemap URLs come from these values. CSS asset URLs remain relative to the stylesheet.

For an approved owned domain, update the origin, canonical URLs via rebuild, GitHub Pages settings and DNS as described in DEPLOYMENT.md. Do not create a CNAME for an unowned example domain.

## Publishing content

Edit `content/articles.mjs` and use distinct original sections with a useful purpose, category, summary, reading time and public primary references. Keep publication/modification dates accurate in the article template (initial five articles: 16 December 2026). Related articles and share links are generated. Topic labels are not empty category pages.

Add project-specific responsibilities, architectural diagrams and verified outcomes only when the owner supplies authorized detail. Store descriptions establish product features, not individual authorship, customer revenue or medical effectiveness. AI repository scorecards are not independent award evidence.

## Verification limits

SEO score and automated metadata checks do not guarantee rankings, rich results or indexation. External link availability differs by region and can change. See docs/external-links.json and TESTING.md for actual results and follow-up items.
