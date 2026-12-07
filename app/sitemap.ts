import type { MetadataRoute } from "next";
import { launched, site } from "@v3/content/site";
import { siteHref } from "@v3/lib/href";
import { pagePaths } from "@v3/lib/pages";

/** The main site's pages (v3). v2 is not listed: it is hidden from search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!launched) return [{ url: site.url }];
  return Object.values(pagePaths).map((path) => ({ url: `${site.url}${siteHref(path)}` }));
}
