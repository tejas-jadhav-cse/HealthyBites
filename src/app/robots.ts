import type { MetadataRoute } from "next";
import { isLive, siteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return isLive
    ? { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${siteUrl}/sitemap.xml` }
    : { rules: { userAgent: "*", disallow: "/" } };
}
