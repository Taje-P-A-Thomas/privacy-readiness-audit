# Privacy Readiness Audit

![CI](https://github.com/Taje-P-A-Thomas/privacy-readiness-audit/actions/workflows/ci.yml/badge.svg)

Readiness assessments against Jamaica's Data Protection Act 2020 and the EU GDPR, with every gap tracked to an owner and a date.

**Live demo:** https://taje-dpa-audit.vercel.app  
**Portfolio pillar:** Data & Governance  
**More of my work:** [all projects](https://github.com/Taje-P-A-Thomas?tab=repositories)

![Screenshot](docs/screenshot.jpg)

## The problem

Organisations in Jamaica must meet the Data Protection Act 2020, and many also serve EU customers, but few can say where they stand or what to fix first.

## What it does

Run an assessment across 23 controls mapped to the DPA 2020 standards and GDPR articles. It scores each organisation live, ranks the gaps and tracks remediation to owners and due dates.

- 23 controls mapped to the DPA 2020 standards and GDPR articles
- Live scoring with a ranked list of gaps
- Remediation tracker with owners, due dates and status
- Score history for every assessment
- CSV export and printable reports

## Who it's for

Clinics, fintechs, retailers and any organisation that handles personal data in Jamaica or the EU. Educational self-assessment, not legal advice.

## How it works

Built with Next.js 15 (App Router and Server Actions) on Vercel, with Neon Postgres behind it. Each of the 23 controls is mapped to the Data Protection Act 2020 standards and GDPR articles. As controls are answered, the organisation is scored live and its gaps are ranked. Each gap becomes a remediation task with an owner, a due date and a status, every assessment keeps its score history, and reports export to CSV or print.

## Built with

| | |
|---|---|
| **Languages** | JavaScript (JSX), SQL, CSS |
| **Tools** | Next.js 15 (App Router), React 19, Server Actions, Route Handlers, Neon Postgres (pg), shared @pillar/core package (sign-in, database, SVG charts), Vercel, CSV export |
| **Architecture** | Browser → Next.js 15 App Router on Vercel (React Server Components and Server Actions) → control scoring engine and remediation tracker → shared core: cookie sessions with scrypt-hashed passwords → Neon Postgres (own table prefix) |

## Accessibility and quality

- Every field has a name a screen reader reads out, including the fields inside tables.
- A "Skip to content" link, a clear keyboard focus ring, and dialogs that keep focus inside until you close them.
- Text colours meet contrast guidelines, and buttons are at least 40 px tall on phones.
- Loading, error and "page not found" screens, so nothing ever shows a blank page.
- A share image and preview text for links posted in chats and social apps.
- Security headers (HSTS, no-sniff, frame and referrer rules) on every response.

## Outcome

Live with a demo account and fictional organisations. It's a readiness tool, not legal advice.

## Checks

`npm run lint`, `npm run format:check`, `npm run typecheck` (JSDoc type check) and `npm test` (unit tests of the calculations and of sign-in) run anywhere.
`npm run build && npm run test:smoke` starts the app against a Postgres `DATABASE_URL` and opens every page.
GitHub Actions runs all of these on every push.

## Run it on your own computer

You need Node.js 20 or newer and a Postgres database (a free Neon one works).

```bash
npm install
cp .env.example .env.local    # then put your connection string in it
npx next dev -p 3101
```

Open http://localhost:3101 and press **Explore the demo account**. The app creates its own tables on first use and builds the demo account the first time someone opens it.

## Deploy on Vercel + Neon

1. In Neon, create a project, press **Connect**, turn on **Connection pooling** and copy the connection string (the host has `-pooler` in it).
2. In Vercel, import this repository as a new project. Leave **Root Directory** empty; Next.js is detected automatically.
3. Add one environment variable, `DATABASE_URL`, with the Neon string, and deploy.

Sign-in uses the database, so no other key is needed. The app's tables have their own prefix, so it can share a database with my other apps.

## Code layout

```
app/              pages, server actions and API routes (Next.js App Router)
components/       this app's React components
lib/              this app's logic and database helpers
packages/core/    shared core: sign-in, database helper, charts, formatting and styles
```

`packages/core` is the same small library all ten of my data and venture apps use, copied in so this repo stands alone.

## Licence

All rights reserved. Copyright (c) 2026 Tajé Pierre André Thomas. The code is published so people can read it; copying, modifying, distributing or using it needs his written permission. See [LICENSE](LICENSE).
