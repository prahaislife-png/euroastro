// Every environment variable the app reads, in one place. See .env.example.

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable ${name}`);
  return v;
}

export const env = {
  get databaseUrl() { return required("DATABASE_URL"); },
  /** Public base URL without a trailing slash, e.g. https://euroastro.example */
  get appUrl() {
    const explicit = process.env.APP_URL;
    if (explicit) return explicit.replace(/\/+$/, "");
    if (process.env.VERCEL_PROJECT_PRODUCTION_URL && process.env.VERCEL_ENV === "production") {
      return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
    }
    if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
    return "http://localhost:3000";
  },
  /** Secret for signing order, download and delete-my-data links. */
  get appSecret() { return required("APP_SECRET"); },
  get stripeSecretKey() { return required("STRIPE_SECRET_KEY"); },
  get stripeWebhookSecret() { return required("STRIPE_WEBHOOK_SECRET"); },
  /** Stripe Tax is on unless explicitly switched off (e.g. a test account without tax set up). */
  get stripeTaxEnabled() { return process.env.STRIPE_TAX_ENABLED !== "false"; },
  get resendApiKey() { return required("RESEND_API_KEY"); },
  /** Sender, e.g. "Euroastro <hello@your-domain>" */
  get emailFrom() { return required("EMAIL_FROM"); },
  /** Where withdrawal requests and customer replies go. */
  get ownerEmail() { return required("OWNER_EMAIL"); },
  get cronSecret() { return required("CRON_SECRET"); },
  /** Local Chromium binary for PDF printing outside Vercel. */
  get chromiumPath() { return process.env.CHROMIUM_PATH || undefined; },
};
