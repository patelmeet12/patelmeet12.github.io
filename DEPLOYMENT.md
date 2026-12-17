# GitHub Pages deployment

## Current state

GitHub Pages publishes the root of `main`. The custom domain is `meetpatel.cv`. Validation on `develop` does not change production.

## Build and review

```sh
npm ci
npm run build
npm run check
npm run test:e2e
```

The build creates clean static output in `dist/` and equivalent generated pages at root. Original assets remain unchanged. The `.github/workflows/validate.yml` workflow validates pull requests and selected branch pushes, then uploads build/test artifacts. It deliberately has **no publish or deployment job**.

## Preserve branch/root hosting

If Pages currently deploys from a branch root, keep that setting. After review, merge the source and generated HTML/assets into that configured branch. Include all generated routes, robots.txt, sitemap.xml and `.nojekyll`; do not copy `node_modules`, docs or test reports into a deployment artifact. GitHub’s existing branch deployment can then publish the reviewed files. A root `.nojekyll` avoids Jekyll processing.

## Optional artifact deployment

If the owner later chooses GitHub Actions as the Pages source, add a separately reviewed deployment workflow using official `configure-pages`, `upload-pages-artifact` (path `dist`) and `deploy-pages` actions. Grant `pages: write` and `id-token: write` only to that deployment job. Protect its `github-pages` environment as appropriate. The present validation workflow does not need those privileges.

## Routing and asset paths

- Detail routes are real folders with `index.html`; direct visits and refresh work on GitHub Pages.
- The user-site base path is empty. For a repository project site, set `site.basePath` before rebuilding.
- Root `404.html` uses absolute configured asset paths and is noindexed.
- Use HTTPS for configured providers and links. GitHub Pages controls response headers and TLS; the project does not claim server-side header enforcement.
- The preview server supports gzip to resemble compressed static hosting. Production compression/cache behavior is controlled by GitHub Pages and should be measured again after deployment.

## Custom domain

1. Verify ownership at https://github.com/settings/pages using GitHub's TXT record.
2. Publish the root CNAME on main and confirm `meetpatel.cv` in repository Settings → Pages. Keep content/site.mjs in sync with CNAME.
3. Replace parking records at the apex with four A records, one each for 185.199.108.153, 185.199.109.153, 185.199.110.153 and 185.199.111.153. Set www to a single CNAME targeting patelmeet12.github.io. Preserve mail and verification records.
4. Check both hosts, enable Enforce HTTPS when available and submit https://meetpatel.cv/sitemap.xml to Search Console.

## Owner configuration before public release

Review portfolio wording, external links marked unavailable, article copy and permission to display project images. Configure a real form provider if direct submissions are required, booking/WhatsApp/résumé only when available, approved pricing if desired, and analytics/verification IDs only for actual accounts. Review the privacy notice whenever a provider changes. Keep every private token outside this static repository.
