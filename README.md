# Euroastro

Western astrology web app for European customers: a free birth chart, four paid reports (Your 2027, Europe Map, Portrait, Couple report), an interactive astrocartography map of Europe, city pages, gift vouchers and sign-in by email link.

Next.js (App Router, TypeScript) on Vercel, Postgres (Neon), Stripe Checkout with Stripe Tax, Resend for email, PDF printing with headless Chromium.

## How it fits together

| Part | Where |
| --- | --- |
| Chart maths (planets, angles, Placidus houses, aspects, map lines, 2027 transits, couple comparison) | `src/lib/engine/` |
| Interpretation texts, one folder per language | `src/content/en/` |
| Interface texts, one file per language | `src/i18n/messages/en.ts` |
| Report builders (HTML for screen and PDF) | `src/lib/reports/` |
| Orders, payment, fulfilment, gifts, emails | `src/lib/orders.ts`, `src/lib/gifts.ts`, `src/lib/emails.ts` |
| Pages (under a language segment) | `src/app/[lang]/` |
| API routes | `src/app/api/` |
| Database migrations | `db/migrations/` |
| Data: 194 cities, Europe outline, birthplace search | `data/` |

### Rules the code keeps

- **Paid content is produced only after payment.** Free endpoints (`/api/free`) return signs, the chart wheel, line positions and a one-line teaser; report text is generated in `fulfilOrder` after Stripe confirms payment and is served only through a signed order link.
- **Consent at checkout.** The tick box is never pre-ticked. The exact wording and the timestamp are stored in the `consents` table and repeated in the order email.
- **Data minimisation.** Only email, name, birth details and the order are stored. Unpaid orders are deleted after 24 hours. Every email carries a delete-my-data link.
- **Verified maths.** `npm test` compares the engine with Swiss Ephemeris reference values for 20 births (tolerance 0.01°). Swiss Ephemeris itself is not a dependency (its free licence is AGPL); `scripts/make-engine-ref.py` only regenerates the reference file.

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:migrate           # creates the tables
npm run db:places            # loads the birthplace search data
npm run dev
```

Checks:

```bash
npm test          # engine against Swiss Ephemeris, map lines, prices, validation
npm run lint
npm run typecheck
npm run build
```

End-to-end runs against a local dev server, without Stripe (the payment webhook is simulated with a correctly signed event):

```bash
npx tsx scripts/e2e-local.ts year2027 portrait   # order, webhook, reports, PDFs, email
npx tsx scripts/e2e-gift.ts                      # gift, redeem, sign-in, delete-my-data
```

## Environment variables

Listed with explanations in `.env.example`.

| Variable | Needed for |
| --- | --- |
| `DATABASE_URL` | Postgres. On Vercel it is set by the Neon integration. |
| `APP_URL` | Public address used in emails and Stripe return links. |
| `APP_SECRET` | Signing order, download, sign-in and delete-my-data links. |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Payments. The webhook endpoint is `/api/stripe/webhook`; events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`, `charge.refunded`. |
| `STRIPE_TAX_ENABLED` | `true` unless the Stripe account has no tax set-up yet. |
| `RESEND_API_KEY`, `EMAIL_FROM` | Transactional email. |
| `OWNER_EMAIL` | Inbox for withdrawal requests and customer replies. |
| `CRON_SECRET` | Authorises the daily housekeeping job. |

## Deployment

`vercel.json` runs `scripts/db-setup.mjs` before every build: it applies pending migrations and loads the birthplace table when it is empty. A daily cron (`/api/cron/maintenance`) deletes unpaid orders, retries failed deliveries and sends gift vouchers whose delivery date has come.

## Adding a language

1. Add the code to `src/i18n/config.ts`.
2. Copy `src/i18n/messages/en.ts` and the folder `src/content/en/`, translate them, and register both in `src/i18n/index.ts` and `src/content/index.ts`.

The default language is served without a prefix (`/2027`); others get one (`/de/2027`).

## Before launch

- Fill in `src/lib/business.ts` (business name, address, registration and VAT numbers).
- Have the legal texts in `src/content/en/legal.ts` reviewed by a lawyer. They are marked as placeholders on the site.

## Data and licences

- `data/places.tsv.gz` and `data/cities.json`: GeoNames `cities15000` (CC BY 4.0, https://www.geonames.org), built with `scripts/build-places.mjs` and `scripts/build-cities.mjs`.
- `data/europe.json`: Natural Earth (public domain) via the `world-atlas` package, built with `scripts/build-map.mjs`.
- Fonts in `src/fonts/`: Fraunces, Inter, Noto Sans Symbols (SIL Open Font License 1.1).
- `astronomy-engine`: MIT.
