# Infinite Restorations

A landing page for Illinois roofing contractors to request a free claim audit. Built with React, TypeScript, Vite and Tailwind CSS.

## Project scope

Keep this website independent of all CRMs. Do not build a CRM into the site or connect forms, content management, or user accounts to an internal or external CRM. Any future Supabase features must work independently.

## Multi-page site

Serve the full Vite build at the domain root with directory index support. Each route has its own index.html and React entry point. The homepage uses src/main.tsx. Other entries live in src/pages, with navigation and common sections in src/sections.tsx. The full campaign is at /increase-my-claim/. For WordPress, run `npm run build:wordpress` and follow the [theme deployment guide](wordpress/DEPLOY.md).

## Run locally

Use Node.js and npm. This project was tested with Node.js 26.

```sh
npm install
npm run dev
```

Open the local URL printed in your terminal.

**The form sends to the configured Formspree inbox, even locally.** To disable submissions, set `VITE_FORMSPREE_ENDPOINT=` in `.env.local` and restart Vite. See [.env.example](.env.example) for other settings.

## Edit the page

| What to change | File |
| --- | --- |
| Page sections | [src/main.tsx](src/main.tsx) |
| Copy, fees and FAQs | [src/data/content.ts](src/data/content.ts) |
| Contact details and Formspree | [src/config/site.ts](src/config/site.ts) |
| Colors, fonts and layout | [src/index.css](src/index.css) |
| Audit form | [src/components/ClaimAuditForm.tsx](src/components/ClaimAuditForm.tsx) |

## Test and deploy

```sh
npx playwright install chromium
npm run lint
npm test
npm run build
```

Browser tests simulate submissions and send no leads. Publish the generated `dist/` folder at the root of your HTTPS site.

## Before launch

- [ ] Confirm fees, licensing, contact details and permission to use the images.
- [ ] Approve the consent text and disclaimer. Set `VITE_PRIVACY_URL` before collecting leads.
- [ ] Enable [Turnstile](https://help.formspree.io/articles/form-and-project-settings/protecting-your-forms-with-cloudflare-turnstile) for your domain. Set `VITE_TURNSTILE_SITE_KEY` before building. Keep the **secret key in Formspree only**.
- [ ] Review [domain restrictions](https://help.formspree.io/articles/form-and-project-settings/restrict-to-domain) for all forms in the Formspree project and verify inbox delivery.
