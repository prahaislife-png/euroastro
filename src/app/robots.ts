import type { MetadataRoute } from "next";
import { env } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/order/", "/redeem/", "/account", "/delete-my-data"] }],
    sitemap: `${env.appUrl}/sitemap.xml`,
  };
}
