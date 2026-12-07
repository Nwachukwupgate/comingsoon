import type { MetadataRoute } from "next";
import { launched, site } from "@v3/content/site";

/* v3 is the main site. v2 at /v2 carries a noindex tag; it is not blocked here,
   because a crawler has to read the page to see that tag. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/v3/api/"] },
    sitemap: launched ? `${site.url}/sitemap.xml` : undefined,
  };
}
