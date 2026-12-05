import type { NextConfig } from "next";

// Routes that print PDFs need the Chromium binary shipped with their server function.
const chromium = ["./node_modules/@sparticuz/chromium/bin/**/*"];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Chromium for PDF printing must stay outside the server bundle.
  serverExternalPackages: ["@sparticuz/chromium", "puppeteer-core"],
  outputFileTracingIncludes: {
    "/api/stripe/webhook": chromium,
    "/api/order/*/status": chromium,
    "/api/redeem": chromium,
    "/api/cron/*": chromium,
  },
};

export default nextConfig;
