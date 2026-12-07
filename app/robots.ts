import type { MetadataRoute } from "next";
import { site } from "@/lib/content";

// The site is exported as plain files, so robots.txt is written once, when the site is built.
export const dynamic = "force-static";

// Every page may be crawled. The file mainly tells search engines where the sitemap is.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
