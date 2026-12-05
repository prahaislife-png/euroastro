# Euroastro

Western astrology web app for European customers. Next.js (App Router, TypeScript), Postgres, Stripe Checkout with Stripe Tax, Resend, PDF printing with headless Chromium.

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:migrate           # creates the tables
npm run db:places            # loads the birthplace search data
npm run dev
```

## Environment variables

All variables are listed with explanations in `.env.example`.

## Data

`data/places.tsv.gz` is built from the GeoNames `cities15000` dump (CC BY 4.0, https://www.geonames.org) with `scripts/build-places.mjs`.
