<div align="center">

<img src="docs/screenshots/banner.webp" alt="XIVARRI" width="720" />

# XIVARRI

**Activities, parties and merch for the 14th Medicine class of the University of Girona: event tickets with QR entry, a merch shop and an admin panel for the committee, in production in Catalan, Spanish and English.**

[![Live site](https://img.shields.io/badge/live_site-xivarri.xivarri.workers.dev-blue)](https://xivarri.xivarri.workers.dev/ca)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Cloudflare](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1%20%2B%20R2-orange?logo=cloudflare)](https://workers.cloudflare.com)
[![Stripe](https://img.shields.io/badge/Stripe-%2B%20Bizum-635bff?logo=stripe)](https://stripe.com)

<img src="docs/screenshots/home.webp" alt="XIVARRI home page" width="800" />

</div>

## What it does

- **Activitats i Festes** — class activities and parties with online ticket sales and QR codes validated at the door from a phone.
- **Merxan** — merch shop with sizes, stock and order management for the organising committee.
- **Payments** — Stripe Checkout and Bizum, with automatic confirmation emails.
- **Admin panel** — sales, attendees and content editing in one place, with Excel export for the treasurer.
- **Three languages** — Catalan, Spanish and English, with the editorial look of the class: *Farem molt XIVARRI*.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Hosting | Cloudflare Workers via OpenNext |
| Database | Cloudflare D1 |
| Storage | Cloudflare R2 |
| Payments | Stripe, Bizum |
| Email | Resend |
| QR | qrcode, jsQR |
| Exports | exceljs |
| Tests | Node test runner, Playwright end-to-end |

## Architecture

```mermaid
flowchart LR
    U[Student] --> W[Next.js on Cloudflare Workers]
    W --> D1[(D1 database)]
    W --> R2[(R2 storage)]
    W --> S[Stripe / Bizum]
    S -->|webhook| W
    W --> E[Confirmation emails]
    A[Committee admin] --> W
    D[Door staff] -->|QR scan| W
```

## Running locally

```bash
npm install
npm run dev
```

Environment variables are documented in `.dev.vars.example`. No secrets are committed to this repository. Production operations are documented in [`docs/production-runbook.md`](docs/production-runbook.md).

## Status

In production for the 14th Medicine class of the University of Girona. Built with AI-assisted development; architecture, payments and deployment decisions are mine.

## Author

Gerard Barrufet Segarra — AI Engineer, UAB / NUS exchange.
[GitHub](https://github.com/Barru23) · [LinkedIn](https://www.linkedin.com/in/gerard-barrufet-segarra)
