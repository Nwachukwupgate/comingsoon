import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { basePath, filesPath, launched } from "./content/site";
import { defaultLocale, languageCookie, locales } from "./i18n/config";

/* Pages live in app/[locale] and are built once per language. Visitors see one
   address for all languages (/v3/about): the language cookie decides which
   built page is served, and English is used when there is no cookie. */
const others = locales.filter((l) => l !== defaultLocale);
// Once launched, the site shares "/" with files and API routes: skip those.
// Rewrites run one after another, so paths that already start with a language
// must be skipped too, or "/" would become "/en" and then "/en/en".
const skip = ["api/", "_next/", ".*\\.", ...locales.map((l) => `${l}(?:/|$)`)].join("|");
const rest = launched ? `/:path((?!${skip}).+)` : `${basePath}/:path*`;
const root = basePath || "/";

const config: NextConfig = {
  // Scripts, styles and resized images are served under filesPath, so they
  // never clash with the main site's own files on the shared domain.
  assetPrefix: filesPath,
  images: { formats: ["image/avif", "image/webp"], path: `${filesPath}/_next/image` },
  async redirects() {
    return [
      // The built pages are not public addresses.
      ...locales.flatMap((l) => [
        { source: `/${l}`, destination: root, permanent: false },
        { source: `/${l}/:path*`, destination: `${basePath}/:path*`, permanent: false },
      ]),
      ...(launched
        ? [
            { source: "/v3", destination: "/", permanent: false },
            { source: "/v3/:path*", destination: "/:path*", permanent: false },
          ]
        : []),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: `${filesPath}/_next/:path+`, destination: "/_next/:path+" },
        // API routes live at /api; the site's addresses put them under basePath.
        ...(basePath ? [{ source: `${basePath}/api/:path*`, destination: "/api/:path*" }] : []),
        ...others.flatMap((l) => {
          const has = [{ type: "cookie" as const, key: languageCookie, value: l }];
          return [
            { source: root, has, destination: `/${l}` },
            { source: rest, has, destination: `/${l}/:path*` },
          ];
        }),
        { source: root, destination: `/${defaultLocale}` },
        { source: rest, destination: `/${defaultLocale}/:path*` },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default createNextIntlPlugin("./i18n/request.ts")(config);
