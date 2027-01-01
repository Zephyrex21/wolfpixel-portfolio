# WolfPixel — Saurabh Raj Shekhar

[Live portfolio](https://saurabhraj.is-a.dev/) · [ECHO AI portfolio](https://echo-ai-portfolio.vercel.app/) · [GitHub](https://github.com/Zephyrex21)

A monochromatic, developer-focused portfolio for Saurabh Raj Shekhar, a Computer Science and Data Science undergraduate at NSUT Delhi. The site presents selected applied AI, data and software engineering projects, developer tools, skills and a career timeline.

## Stack

React 18, TypeScript, Vite, Tailwind CSS 4, Framer Motion, GSAP, Lenis, Lucide and Vercel Functions. The contact endpoint uses the Brevo transactional email API.

## Local development

```bash
npm ci
npm run dev
npm run lint
npm run build
npm run start
```

The Vite dev server does not execute the Vercel contact function; use Vercel local development for an end-to-end contact test.

## Content maintenance

- `src/data/profile.ts`: public profile details, DSA count and key links.
- `src/data/projects.ts`: selected and additional projects; the hero's showcase count derives from these lists.
- `src/data/caseStudies.ts`: role-based project organization, scoped evidence, architecture, limitations and source links; review against the underlying docs before updating metrics.
- `src/components/Home/About.tsx`: education, certifications and journey.
- `src/components/Home/DeveloperTools.tsx`: developer tools, including SYNTRA.
- `public/screenshots/`: theme-specific project previews. Analyst, Agentic Knowledge Engine, ECHO and ChatSite use current desktop screenshots captured from their public deployments on 28 December 2026, in both themes. Relay uses a screenshot from its repository. Versioned filenames avoid serving stale images.
- `public/assets/resume.pdf`: approved master résumé; update the version query in `src/data/profile.ts` when replacing it. Both download actions share this URL.
- `src/data/contributions.ts`: dated, source-linked contributions snapshot; separate merged upstream PRs, open PRs, issue discussions and related work. Do not count fork-only or mirrored work as upstream merges.
- `index.html`, `public/robots.txt`, `public/sitemap.xml`: canonical metadata. Keep these aligned with the production domain.
- `public/og-image.png`: social preview asset; refresh when branding or profile data changes.

## Features

Persistent light/dark theme, responsive project cards, role filters, expandable evidence-led engineering case studies, keyboard-accessible screenshot lightbox, filterable open-source contribution explorer, command palette (Ctrl/Cmd+K), live GitHub public repository statistics, sorting visualizer, and a contact form with direct email fallback.

## Contact API

The public form accepts only addresses in the `@gmail.com` domain, on both the client and server. Format validation is not proof of mailbox ownership. Direct mail links remain outside the form's control.

1. In [Brevo](https://app.brevo.com/), register and verify a sender under Settings → Senders, Domains, IPs. Authenticate a domain you control if available. Brevo can rewrite free Gmail sender addresses to its own sending domain.
2. Under Settings → SMTP & API → API Keys & MCP, generate a regular API key named `WolfPixel Contact`. Choose Restricted access, Transactional email: All (required for sending); leave unrelated resources at None.
3. In Vercel → WolfPixel → Environment Variables add the following values for Production (and a separate Preview key if required):
   - `BREVO_API_KEY`: Brevo key, Secret.
   - `CONTACT_TO_EMAIL`: your receiving inbox.
   - `CONTACT_FROM_EMAIL`: verified Brevo sender address.
4. Redeploy or merge the branch after configuration is complete. Submit a contact form test from a Gmail address and check Brevo's Transactional logs and your inbox. Reply-To is the visitor's Gmail address.
5. After successful delivery, remove the old Resend key and misspelled legacy sender variable from this project's Vercel settings; revoke the old provider key only if no other project uses it.

The REST API key stays exclusively in the server function; no SMTP password or client-side key is needed. Unconfigured or failed delivery preserves the direct email fallback. See [Brevo API documentation](https://developers.brevo.com/reference/send-transac-email).

## Deployment

Import this repository in Vercel, using the Vite framework preset and `npm run build` with output directory `dist`. SPA routing and asset caching are configured in `vercel.json`. Deploy after setting server-side contact configuration and verify the production domain.

## Verification

Run the lint and production build commands before merging. Verify responsive layouts, project/demo links, theme toggling, keyboard navigation, résumé download, and contact delivery in a configured environment. Project descriptions are based on their public repository documentation, not independent performance guarantees.

### Shareable recruiter views

Use the project filters, then **Share view** for a link that retains the selected role (for example, `/?focus=ai-ml#projects`). Every featured project also has a stable case-study link that expands its engineering evidence on direct entry.

### Quality checks

Run `npm test` (Node 24 recommended; Node's built-in TypeScript stripping is used for test imports). This builds the actual production output, then checks project inventory, current screenshots, SEO assets, role links, a gzip bundle budget, and the contact endpoint with mocked delivery. No email is sent during testing.

The optional browser QA suite (`scripts/browser-qa.mjs`) checks 320, 390, 768 and 1366 pixel responsive layouts, role filters, deep links, theme switching, keyboard modal focus, and the contact fallback. It captures accessibility findings and screenshots in `qa-results/`. Lighthouse and axe reports are diagnostic baselines, not certifications. Browser QA requires Playwright and the optional QA dependencies; the GitHub workflow installs these separately from production dependencies.

The contact form supports an email-draft fallback and validates input server-side. Origin checks help prevent cross-site browser submissions but are not a substitute for a durable rate limit or CAPTCHA if the public email endpoint is enabled.

### Performance and accessibility

The production site self-hosts the Latin variable fonts with their OFL licenses, preloads the two primary fonts, and uses smaller responsive WebP derivatives for previews while preserving full-size screenshots for the lightbox. Scroll reveals retain transform-based motion without dimming text. The contact endpoint requires the canonical sender variable and never uses a legacy provider fallback.

### Project evidence and guided demonstrations

Project cards open accessible, shareable detail dialogs rather than expanding inline. Featured dialogs separate overview, measured evidence and guided demonstrations. The [project evidence review](docs/project-evidence.md) records source runs, benchmark scope, release snapshots and the update policy. Synthetic demo inputs live in `public/demo/`; they are not real user records.

### Contact protection and deployment checks

The contact endpoint rejects missing/cross-site origins, uses a honeypot, and applies a bounded per-instance rate limit and duplicate window. For distributed limits across Vercel instances, configure both `PORTFOLIO_REDIS_URL` and `PORTFOLIO_REDIS_TOKEN` (Upstash REST). These are server-side variables, never VITE_ variables. Redis keys use an application-specific prefix and HMAC identifiers, and expire automatically. A configured Redis failure returns a safe 503 and preserves the mail draft fallback. Without these variables the protection is per instance only, not a global quota. No paid resources are required for the code itself. Prefer a separate database; do not reuse an unrelated project database without approval.

The API returns 409 for recently submitted identical messages, 429 for rate limits, and 504 for uncertain delivery; request IDs can correlate provider failures without logging message content. Provider acceptance is not proof of mailbox delivery.

The CI checks the full app dependency tree, TypeScript API and frontend, browser regression suite and Lighthouse thresholds. CSP is in report-only mode initially; frame protection is enforced independently with X-Frame-Options.
