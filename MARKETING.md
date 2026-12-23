# Marketing and lead generation

## Visitor journey

The hero presents verified experience, the existing 22-app inventory, primary consultation and work CTAs, and a project-estimate link. Services lead to eight dedicated pages; work and public AI prototypes provide evidence. Process, engagement options and FAQs address common buying questions before a scope builder and project enquiry.

No fabricated testimonials, ratings, delivery guarantees or unapproved rates are shown. The original 36% Job Success metric, earnings and arbitrary proficiency percentages were removed from public marketing. The app inventory is labeled as portfolio records rather than a newly asserted delivery result.

## Contact form setup

The three-step form posts to [Formspree](https://formspree.io/forms/mbgyzqlg/submissions) for notification at `patelmeet0809@gmail.com`. Failed requests preserve the form and offer an email draft or copy option. Neither fallback counts as `generate_lead`.

To replace the submission endpoint:

1. Create a form-provider account or your own server endpoint. Do not add a fake backend to GitHub Pages.
2. Use a public HTTPS endpoint accepting JSON POST with CORS for the site origin. It must return a successful 2xx response only after accepting the enquiry; errors must return non-2xx. The default timeout is 15 seconds.
3. Set `site.form.endpoint` and, if needed, `timeoutMs` in `content/site.mjs`; rebuild. The privacy page and form copy update from this configuration.
4. Allow these fields: `name`, `email`, `company`, `country`, `projectType`, `service`, `budget`, `timeline`, `description`, `contactMethod`, `scope`, `consent`, `website` (honeypot), `_subject`.
5. Configure server-side validation, origin restrictions, rate limits, spam controls, authorized recipients, retention and provider-specific verification. Client honeypot/minimum completion time are friction, not a security boundary. Add a CAPTCHA only if the chosen provider requires it; none is configured here.
6. Test a real submission in the owner’s account, check receipt, provider errors, timeouts and mobile behavior. Mocked browser tests verify the protocol but do not establish a working third-party account.

The form retains values on errors and offers an email fallback. The site requires an HTTP 204 or a successful JSON response with `ok: true` and no errors. Confirm inbox delivery separately. No contact text is injected as HTML or sent to analytics.

## Booking, WhatsApp and résumé

- `site.bookingUrl`: owner-approved HTTPS scheduling URL, e.g. an actual Calendly event. Opens externally; no embedded calendar or cookie-heavy widget. Without it, consultations are arranged by email.
- `site.whatsappUrl`: a verified HTTPS WhatsApp link for the owner’s approved business number. Floating CTA is absent until configured.
- `site.resumePath`: local existing file, e.g. `/assets/meet-patel-resume.pdf`. The build verifies the file exists; no résumé is fabricated.

## Calculator pricing

The five-step tool supports platform, complexity, feature selection, timeline, optional budget, USD/INR/GBP/EUR/AED and reset. Selections transfer into the enquiry form. Without approved prices it says **Request a Custom Estimate**.

Approved configuration must have this shape; placeholders below are descriptions, not deployable prices:

```js
pricing: {
  approved: true,
  currencies: {
    USD: {
      base: { /* exact complexity label: [approvedMinimum, approvedMaximum] */ },
      platform: { /* exact platform label: approvedMultiplier */ },
      features: { /* exact feature label: [approvedMinimum, approvedMaximum] */ }
    }
  }
}
```

The base range is multiplied by the platform factor, then selected feature ranges are added. Every selected component must have valid approved data in that currency or the tool falls back to custom estimate. No automatic currency conversion or FX claim is made. All estimates remain indicative and non-binding.

## Analytics setup

Configure `site.analytics.ga4` (`G-…`) **or** `gtm` (`GTM-…`), plus optional `clarity`. Production uses direct GA4 stream `G-957J2NXEEY` in [meetpatel.cv](https://analytics.google.com/analytics/web/#/a421695216p571218805/admin/events/hub). Enhanced Measurement is off. The build prevents simultaneous direct GA4 and GTM to avoid duplicate installations. The Privacy page opens preferences when analytics are configured. Analytics load only after consent; Do Not Track and Global Privacy Control prevent loading. Rejection after loading reloads the page to stop tools.

For GA4, **disable Enhanced Measurement** events (especially form interactions, site search and history-based page changes) in the stream. This implementation deliberately sends sanitized manual page/conversion events. For GTM, publish only audited tags that respect consent, do not read forms, do not infer ad consent and use sanitized `page_location`. Container administrators remain responsible for any newly added tag. For Clarity, use strict masking in the account and preserve `data-clarity-mask` on calculator, summary and enquiry; review masking with synthetic data before enabling.

| Event | Trigger |
| --- | --- |
| `consultation_click` | Consultation CTA or arrange-by-email link |
| `contact_form_start` | First form input |
| `email_click` | Direct email link, excluding consultation CTAs and drafts |
| `enquiry_copy` | Successful copy of enquiry text |
| `enquiry_draft_click` | Prepared email link clicked, a key event counted once per session. Delivery is unknown. |
| `generate_lead` | Key event counted per successful provider response. Requires analytics consent. |
| `whatsapp_click` | Configured floating WhatsApp CTA |
| `portfolio_view` | Portfolio enters the viewport |
| `project_estimate_complete` | Scope handed to enquiry |
| `resume_download` | Configured résumé download |
| `external_project_click` | Store or public source click |

Custom event parameters use project identifiers and campaign codes. Page attribution uses the referring origin and excludes its path and query. UTM source/medium/campaign accept 1–64 characters from letters, digits, underscore and hyphen. URL query strings are removed before optional providers load. Campaign codes are kept in sessionStorage only after consent. Never encode a person, email or confidential project in a campaign code. Form descriptions, budgets, names, country and contact data are never analytics fields.

## Next marketing work

Review service positioning and articles before publication, validate contact integrations, add independently authorized testimonials and approve detailed responsibilities/outcomes for case studies. Publish useful technical work and share relevant project links on the existing LinkedIn/Medium/GitHub profiles. Use campaign codes such as `utm_source=linkedin&utm_medium=organic&utm_campaign=mobile_mvp` to evaluate enquiries after opt-in analytics is configured. Do not create fake offices or duplicate country landing pages.
