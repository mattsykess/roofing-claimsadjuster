# Illinois claim supplementing
## Reference map and implementation plan
Use JobHQ's Illinois offer and order with the live Storm Damage CSS cascade and media queries. The workspace had no supplied HTML.
1. Header and final links use the centered logo and folded actions.
2. The hero audit button links to the single form in the contact section.
3. Replace unapproved statistics with four assurance cards.
4. Explain estimate omissions on a white panel.
5. Map submission, Xactimate and review to numbered service cards.
6. Map illustrative recovery math to assurance cards.
7. Replace founder quote with contractor workflow and brand photography.
8. Pair benefits with full appointment form.
9. Use five single-open FAQ buttons.
10. Repeat audit action over blueprint.
11. Reuse office details, social bar and mobile phone action.
Build themed components first, integrate Fetch, then check layouts and mocked submissions.

## Run and verify

Use Node 26 (tested), npm install and npm run dev. The public Formspree endpoint defaults to the value in src/config/site.ts. GitHub builds require no additional Formspree configuration. To override it, set VITE_FORMSPREE_ENDPOINT in the build environment or .env.local. An explicitly empty value disables submissions. Restart after changes. Only public values belong here. Use an approved https://formspree.io/f/ identifier URL, optional HTTPS booking link and approved HTTPS metadata and privacy URLs. Rebuild before deploying dist to a static HTTPS host at the domain root.

Run npm run lint, npm run build, npx playwright install chromium and npm test. The test starts local Vite servers with overridden configuration and intercepts Formspree in Chromium. It checks ten widths from 320 to 1920, FAQ keyboard interaction, anchors, mobile call visibility, empty fields, missing destination, simulated 503 and success responses, source attribution and booking. Live delivery, Lighthouse, assistive technology and physical devices remain untested.

## Launch checklist

- [ ] Confirm the service scope, free audit, timing, communication permissions, licensing, no upfront charge and recovery-only terms including 10% of the increase and 90% retained. The $600 fee on $6,000 extra leaves $5,400. Review all draft copy in src/data/content.ts. Keep pending performance figures and the alternate email unpublished without evidence and approval.
- [ ] Approve disclaimer and consent wording and supply a privacy policy URL before collecting data. Replace the visible pending notice via configuration.
- [ ] Confirm office details and social links in src/config/site.ts. Several Storm Damage footer destinations use Infinite Renovations branding.
- [ ] Approve use of homepage process 02 and 01 photos, Storm Damage logo, blueprint and local fonts. Supply approved canonical and social preview URLs. Public photos are preview assets. No founder, testimonials or noncompetition promises are used.
- [ ] Verify recipient and retention settings, authorize a delivery check and optionally supply booking URL. Missing destination shows telephone fallback. No real leads sent during testing.

## Sources
- https://www.jobhq.ai/clients/infinite-claims-adjusters/increase-my-claim
- https://www.infiniterestorations.com/storm-damage
- https://www.infiniterestorations.com/

Local reference downloads are excluded from version control and the production bundle. Theme and folded action styles are in src/index.css. The darker hero overlay and muted text improve readability.

## Form protection and activation

The form works without a custom backend. The honeypot, validation and duplicate-submit guard run in the browser. A successful request or HTTP 429 starts a 60-second cooldown. Only an expiry timestamp is stored locally. Private browsing or blocked storage can limit persistence. This discourages accidental repeats. Direct requests can bypass browser checks.

Turnstile is inactive until configured. Leave existing Formspree spam protections enabled during setup.

1. Once the deployment hostname is known, create a Managed Turnstile widget in Cloudflare for the hostnames serving the form.
2. Set VITE_TURNSTILE_SITE_KEY to the public site key in the hosting build environment or GitHub Actions build step. Rebuild and deploy. Confirm the widget loads. If a key is configured, submission requires a fresh token. Blocked scripts show a retry and telephone fallback.
3. In Formspree, open the form settings, adjust CAPTCHA settings, select Cloudflare Turnstile and save the matching secret key there only. Coordinate the deployment and settings change to avoid rejected leads. Never put the secret in Git, Vite variables or browser code.
4. In Formspree project settings, review all forms sharing this project before enabling Restrict to Domain. Enter the production domain without scheme or path. Other domains and previews may go to spam. Check the deployed referrer policy permits the origin to be sent.
5. Confirm CAPTCHA enforcement and inbox delivery using a dedicated test form or an authorized live submission. Check spam and usage regularly. Automated tests mock both services. They do not confirm dashboard settings or live delivery.

Provider instructions
- https://help.formspree.io/articles/form-and-project-settings/protecting-your-forms-with-cloudflare-turnstile
- https://help.formspree.io/articles/form-and-project-settings/restrict-to-domain
