# WolfPixel — Saurabh Raj Shekhar

[Live portfolio](https://wolfpixel-portfolio.vercel.app/) · [ECHO AI portfolio](https://echo-ai-portfolio.vercel.app/) · [GitHub](https://github.com/Zephyrex21)

A monochromatic, developer-focused portfolio for Saurabh Raj Shekhar, a Computer Science and Data Science undergraduate at NSUT Delhi. The site presents selected applied AI, data and software engineering projects, developer tools, skills and a career timeline.

## Stack

React 18, TypeScript, Vite, Tailwind CSS 4, Framer Motion, GSAP, Lenis, Lucide and Vercel Functions. The contact endpoint uses Resend.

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

Set the following server-side Vercel environment variables using `.env.example` as a template:

- `RESEND_API_KEY`
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL` (verified sender domain for production delivery)

Never put the Resend API key in client-side variables or commit it. Without configuration, the endpoint returns 503 and the UI offers direct email. Resend's shared test sender has delivery restrictions.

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

The production site self-hosts the Latin variable fonts with their OFL licenses, preloads the two primary fonts, and uses smaller responsive WebP derivatives for previews while preserving full-size screenshots for the lightbox. Scroll reveals retain transform-based motion without dimming text. The contact endpoint accepts the legacy misspelled sender variable only as a migration fallback; use the canonical name for new deployments.

### Project evidence and guided demonstrations

Project cards open accessible, shareable detail dialogs rather than expanding inline. Featured dialogs separate overview, measured evidence and guided demonstrations. The [project evidence review](docs/project-evidence.md) records source runs, benchmark scope, release snapshots and the update policy. Synthetic demo inputs live in `public/demo/`; they are not real user records.
