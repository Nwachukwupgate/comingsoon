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

/* v3 is the main site. Its pages live in app/v3/[locale], built once per
   language, and are served at "/" in the same way as v2: the language cookie
   picks the built page. Its own files are in public/v3-static and its API routes
   stay at /v3/api. The paths below are skipped: v2, v3's files and API, other
   API routes, Next.js files, anything with a file extension, and paths that
   already start with a language (rewrites run one after another). */
const mainSkip = ["v2(?:/|$)", "v3(?:/|$)", "v3-static/", "api/", "_next/", "__", ".*\\.", ...locales.map((l) => `${l}(?:/|$)`)].join("|");
const mainRest = `/:path((?!${mainSkip}).+)`;
const main = [
  ...others.flatMap((l) => {
    const has = [{ type: "cookie" as const, key: languageCookie, value: l }];
    return [
      { source: "/", has, destination: `/v3/${l}` },
      { source: mainRest, has, destination: `/v3/${l}/:path` },
    ];
  }),
  { source: "/", destination: `/v3/${defaultLocale}` },
  { source: mainRest, destination: `/v3/${defaultLocale}/:path` },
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
        { source: `/v3/${l}`, destination: "/", permanent: false },
        { source: `/v3/${l}/:path*`, destination: "/:path*", permanent: false },
      ]),
      // v3 used to be at /v3: old links go to the same page at "/". Its API stays.
      { source: "/v3", destination: "/", permanent: false },
      { source: "/v3/:path((?!api/).*)", destination: "/:path", permanent: false },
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
        ...main,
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
