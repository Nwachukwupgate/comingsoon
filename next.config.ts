import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { basePath, launched } from "./content/site";
import { defaultLocale, languageCookie, locales } from "./i18n/config";

/* Pages live in app/[locale] and are built once per language. Visitors see one
   address for all languages (/v2/about): the language cookie decides which
   built page is served, and English is used when there is no cookie. */
const others = locales.filter((l) => l !== defaultLocale);
// Once launched, the site shares "/" with files and API routes: skip those.
// Rewrites run one after another, so paths that already start with a language
// must be skipped too, or "/" would become "/en" and then "/en/en".
const skip = ["api/", "_next/", ".*\\.", ...locales.map((l) => `${l}(?:/|$)`)].join("|");
const rest = launched ? `/:path((?!${skip}).+)` : `${basePath}/:path*`;
const root = basePath || "/";

/* v3 lives in app/v3/[locale], built once per language like v2, and is served
   at /v3/... in the same way: the language cookie picks the built page. Its own
   files are in public/v3-static, its API routes in app/v3/api. */
const v3Rest = `/v3/:path((?!api/|${locales.map((l) => `${l}(?:/|$)`).join("|")}).+)`;
const v3 = [
  ...others.flatMap((l) => {
    const has = [{ type: "cookie" as const, key: languageCookie, value: l }];
    return [
      { source: "/v3", has, destination: `/v3/${l}` },
      { source: v3Rest, has, destination: `/v3/${l}/:path` },
    ];
  }),
  { source: "/v3", destination: `/v3/${defaultLocale}` },
  { source: v3Rest, destination: `/v3/${defaultLocale}/:path` },
];

const config: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  async redirects() {
    return [
      // The built pages are not public addresses.
      ...locales.flatMap((l) => [
        { source: `/${l}`, destination: root, permanent: false },
        { source: `/${l}/:path*`, destination: `${basePath}/:path*`, permanent: false },
      ]),
      // v3's built pages are not public addresses either.
      ...locales.flatMap((l) => [
        { source: `/v3/${l}`, destination: "/v3", permanent: false },
        { source: `/v3/${l}/:path*`, destination: "/v3/:path*", permanent: false },
      ]),
      ...(launched
        ? [
            { source: "/v2", destination: "/", permanent: false },
            { source: "/v2/:path*", destination: "/:path*", permanent: false },
          ]
        : []),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        ...v3,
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
