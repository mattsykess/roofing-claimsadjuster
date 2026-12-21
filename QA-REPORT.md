# Production readiness review | December 22, 2026

**Hold public release.** This review covers the current working tree and a separately built QA copy of the WordPress theme. Production, draft statuses, the existing release ZIP and Search Console were left untouched. No email was sent. The December 19 findings below remain historical evidence.

## Priorities for sign-off

| Priority | Finding | Acceptance check |
| --- | --- | --- |
| Before packaging | The release ZIP is still the December 19 build. The current source has new hero and roof-plan art but still identifies as 1.4.1. The fresh test ZIP is 6,803,046 bytes, beyond the old 5 MB guidance. | Optimize the images, update the version and deployment instructions, then build once and test that exact archive against staging upload limits. Include untracked source, artwork and tests in the handoff. |
| Before packaging | Both 390 and 1440 px homepages requested both full PNGs before scrolling. Together they are 4,000,766 bytes. The home resource inventory rose from about 1.61 MB to 5.10 MB. | In src/index.css use responsive compressed variants and keep the original artwork outside the shipped archive. Verify the rendered design and cold and warm mobile loads. Update the Customizer description to match the new default. |
| Before packaging | The animated homepage audit link never stabilized for a normal Playwright click in 30 seconds. Coordinate-based touch and mouse tests reached Contact. At 390 x 844 the first form field area begins below the viewport after navigation. | Keep the hit area stationary and animate only the icon. Test with motion enabled. Consider linking directly to the form on mobile and verify sticky header clearance. |
| Before collecting leads | The audit form accepts requests even without a published privacy link. The administration inbox is the fallback and the theme keeps no copy of leads. | Approve policy and consent, verify the linked policy on all form pages and confirm the monitored recipient. Test the WordPress mail path with authorized test data and verify receipt and Reply-To. Confirm failed delivery handling. |
| Before collecting leads | The client waits 60 seconds on a rate limit response. The PHP endpoint can block for up to ten minutes. | Return the remaining wait in Retry-After and show that duration in the form. Test success, throttling and failure on the WordPress path. |
| Approval required | Reviews name Infinite Restorations and Infinite Renovations. The guide alt text and standalone consent also reference Restorations. | Obtain lead sign-off on attribution, assets, consent, contact details, fee wording and claims. Preserve quoted text. |
| Before publication | Hosted plugins, crawl history and real-device behavior remain unverified. | On access-controlled staging check all ten paths, cached transitions, SMTP, cookie banner, mobile Safari and Firefox. Verify one canonical and metadata set per page, redirects, sitemap, intended indexing directives and old pages. Inspect Search Console history without requesting indexing. Confirm a current backup and rollback plan. Get lead approval before publishing. |

## December 22 test evidence

- ESLint, TypeScript, Vite production build, simulated form suite and responsive tests passed. Chromium covered 470 page and viewport combinations plus landscape and expanded layouts.
- Local QA checked 167 link instances, decoded page images, exercised controls and scanned ten pages with axe at 390 and 1440 pixels. Zero issues were reported by that suite. It uses reduced motion by default and cannot establish full accessibility compliance.
- Local PHP 8.3 simulation with WordPress hook stubs passed all ten delayed-script rendering checks and 20 guarded template checks. This did not run the hosted plugin stack.
- Forced image-loading resource totals were 5.10 MB for Home, 4.22 MB for Contact, 5.64 MB for Projects and 5.82 MB for Increase My Claim. These totals are inventories, not load times.

---

# Infinite Claims Adjusters | Local QA review

**December 19, 2026 · Theme 1.4.1 · Hold public release**

The local candidate passed the automated checks below. The live site, WordPress drafts, Search Console and mailboxes were untouched. No customer submissions or emails were sent during this audit. The candidate is for private review.

## Findings and decisions

| Priority | Finding | Resolution or acceptance check |
| --- | --- | --- |
| High | Version 1.4.0 packaged rendered pages as ordinary HTML in the theme views folder. WordPress draft settings cannot govern files served directly by a host. | Fixed locally in 1.4.1. All 20 variants now return content through guarded PHP templates. Confirm the installed version and absence of leftover HTML and cached copies on a private staging clone. This finding does not establish that a crawler accessed any file. Theme assets remain public by design. Use host-level access controls for private staging. |
| High | No verified inbox receipt. The WordPress handler hands requests to wp_mail and does not retain a lead record. A successful response alone cannot establish receipt. | Confirm the monitored recipient in Claims setup, verify SMTP configuration and obtain a matching inbox message from an authorized staging test. Verify Reply-To. |
| High | The form accepts requests without a published privacy link. The footer explicitly says approval is pending when the URL is absent. | Approve and publish the policy, select it in Settings > Privacy and verify the form and footer links while signed out before collecting leads. |
| High | Claims Adjusters branding appears alongside Infinite Restorations in the reviews introduction and guide alt text. One quote names Infinite Renovations. The standalone consent names Restorations, while the WordPress form names Claims Adjusters. | Confirm ownership, attribution and permission for the reviews, flyer, partner logos and photos. Verify fee language, address, hours and phone. Keep original quotes intact. See src/components/Testimonials.tsx, src/components/GuideHero.tsx and src/data/content.ts. |
| Medium | The guide preview link had an accessible name that omitted its visible wording on Homeowners and Increase My Claim. | Fixed the label and retested both widths. Two additional apparent broken links were valid image downloads. The new checker accounts for local file targets. |
| Medium | The setup action is designed for published pages and changes homepage settings. It can report a conflict when managed pages are drafts. | Do not run page creation on production during QA. Test the existing IDs and homepage mapping using a private copy. |
| Medium | Theme metadata and the installed SEO plugin may both provide tags. The campaign is not linked from the primary navigation. | Confirm one canonical URL, title, description and intended robots directive per page in hosted HTML. Confirm campaign discovery and sitemap intent, redirects, old homepage and sample page status. Inspect Search Console history separately. |

## Test evidence

| Local check | Result |
| --- | --- |
| TypeScript, production builds, ESLint | Passed |
| Chromium responsive layouts | 10 pages x 47 viewport sizes passed, plus landscape menus and six expanded layouts per page |
| Static route checks | 167 link instances checked for local paths, file targets and anchors. No unresolved internal targets. All rendered images decoded. One H1 per page, unique titles and descriptions, no duplicate IDs detected. |
| Interaction checks | Mobile menu Escape, expandable controls, keyboard range sliders, logo marquee pause, resume and reduced motion passed |
| Automated accessibility | axe-core WCAG A and AA rule tags at 390 and 1440 pixels across ten pages. No reported violations after fixes. Manual testing remains necessary. |
| Standalone form | Mocked service and challenge behavior passed. These simulations do not verify SMTP. |
| WordPress package | PHP 8.3 WebAssembly with simulated WordPress hooks and local Chromium. All ten pages displayed headings and logos with modules deferred, kept their original header after React attached and showed no captured browser errors. Both privacy variants of each template rendered and returned empty output outside WordPress. |

The largest local resource totals were approximately 2.33 MB on Increase My Claim, 2.15 MB on Projects and 1.61 MB on Home. The test forces lazy images to load, so these are resource inventories. Measure actual cold and warm loads on staging with LiteSpeed and the cookie banner active. Check mobile menu and form readiness with delayed scripts, keyboard focus, screen reader announcements, Safari, Firefox and physical phones. Full WordPress plugin compatibility and Google crawl history remain unverified.

## Reproduce

Use Node 26, installed dependencies and Playwright Chromium. Run npm run lint, npm test, npm run test:responsive, npm run test:qa and npm run build:wordpress. The QA suite writes qa-results.json locally. The package checks above used a separate local PHP harness outside the npm suite. Keep the site in draft until the lead approves the staging review.

Reviewed ZIP SHA-256 is C98CD5C0F2FD16E0AEA944179B1173BD989407CE438085EB317AC387D24A120B.

