# Upsworth PMS

One Next.js project with two parts:

| Address | What it is | Code |
| --- | --- | --- |
| `/` | Coming soon page | `pages/index.tsx` |
| `/v3` | V3 marketing website (hidden from search engines until launch) | `app/[locale]` |

## Run it

Needs Node 20.9 or newer.

```bash
npm install
npm run dev
```

Coming soon: http://localhost:3000. V3 site: http://localhost:3000/v3

Other commands: `npm run build`, `npm start`, `npm run lint`, `npm run type-check`.

## Launch the v3 site

In `content/site.ts`, change `launched` to `true` and deploy. Then:

- the v3 site moves to `/` and replaces the coming soon page,
- `/v3/...` links redirect to the new addresses,
- the no-index tag is removed and `sitemap.xml` lists every page.

Set it back to `false` to undo.

## Environment variables

Copy `.env.example` to `.env`. On the host, add the same names in its settings.

| Name | Needed | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | Sends the enquiry and signup emails. A send-only key is enough |
| `ENQUIRY_FROM` | No | Sender. Default `Upsworth Website <website@upsworth-pms.com>` |
| `ENQUIRY_TO` | No | Where emails go. Default `info@upsworth-pms.com` |

The sender's domain must be verified at [resend.com/domains](https://resend.com/domains).
Until it is, the forms show their failure message. Resend uses its own records
(`send` and `resend._domainkey`), so the Microsoft 365 records on `@` and
`autodiscover` stay exactly as they are. The sender needs no mailbox, because
replies go to the visitor.

**Without a backend (Formspree):** create a form at formspree.io, then in
`components/forms/useEnquiry.ts` change the `fetch` address from `/api/enquiry`
to your Formspree URL and add `Accept: "application/json"` to the headers. You
can then delete `app/api/enquiry`. Server-side validation no longer runs.

## Edit content

| What | Where |
| --- | --- |
| All text | `messages/en.json` |
| Phone, email, address, social links, footer credit, feature flags | `content/site.ts` |
| Services and their images | `content/services.ts` |
| Stats | `content/stats.ts` |
| Testimonials | `content/testimonials.ts` |
| Brand colours | top of `app/globals.css` |
| Calling codes and default phone country | `lib/countries.ts` |
| Logo | `public/v3-static/brand/*.svg` (full, horizontal, mark; `-light` for dark backgrounds), shown by `components/ui/Logo.tsx`. Icons: `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png` |

**Stats:** a stat with `value: null` is hidden. Replace `null` once confirmed.

**Testimonials:** add real ones, with permission, to the list. While it is empty
no testimonial shows anywhere. Once added, on desktop:

- one without `service` becomes the last message as visitors scroll the home hero,
- one with `service` closes that service in the home services section, replacing
  the key fact or disclaimer card there,
- `service: "logistics"` or `"realEstate"` also closes that page's scroll story.

The disclaimers still appear further down both investment pages. Keep each quote
under about 160 characters so it fits the services section on small laptops.

**Investor login:** set `features.investorLogin` to `true` in `content/site.ts`.

**Phone numbers:** every enquiry form has a country selector, defaulting to the
UAE (`defaultCallingCountry` in `lib/countries.ts`). Visitors can type a national
number (`050 123 4567`, `0803 123 4567`) or an international one (`+234 803…`,
`0044 20…`). The form strips the national trunk zero, adds the selected calling
code and stores the number in `+<country><number>` form. Validation accepts any
country code and 8–15 digits, so Nigerian, UK, Indian and other numbers work
alongside UAE ones. The country list and codes live in `lib/countries.ts` and are
labelled at runtime with `Intl.DisplayNames`, so no translation is needed.

## Replace images

V3 uses licensed photography and AI-generated editorial images instead of the
former 3D-rendered placeholders. The source files and licence notes are in
`imagery-sources/`; see `IMAGE-CREDITS.md` before replacing or reusing anything.

| File | Used for | Size |
| --- | --- | --- |
| `hero-skyline.webp`, `hero-skyline-mobile.webp` | Home hero before 3D loads, and on phones | 2400x1350, 1200x1000 |
| `story-truck.webp`, `story-truck-mobile.webp` | Logistics scroll story | 2000x1125, 1200x960 |
| `story-building.webp`, `story-building-mobile.webp` | Real estate scroll story | 2000x1125, 1200x960 |
| `dubai-skyline.webp` | About page header | 1600x1067 |
| `service-*.webp` | Service cards, page headers and scroll-story stills | 1536x1024 or 1600x1067 |
| `public/v3-static/og/*.jpg` | Link previews | 1200x630 |

## Image sources

`IMAGE-CREDITS.md` lists every photograph, its licence and the AI prompts used.
Keep it with the project when images are added or replaced.

## Replace 3D models

The models are drawn in code (`components/three`). To use real ones, add any of
these to `public/v3-static/models` and redeploy. They are picked up automatically, centred
and scaled:

- `skyline.glb` (home hero)
- `truck.glb` (logistics, facing +X)
- `building.glb` (real estate)

Use compressed glTF (Draco is supported, decoder in `public/v3-static/draco`) and aim for
under 1.5 MB each. Update the matching still image so phones show the same thing.

## Motion and fallbacks

- The home hero, the home services section and both scroll stories are pinned on
  screens at least 1024 px wide with a mouse or trackpad. Phones and tablets get
  still images and normal page flow.
- Without WebGL 2 or enough memory, the pinned sections still play, with still
  images that zoom in place of the 3D. On a slow computer the 3D drops its
  sharpness and stops moving by itself, but always follows the scroll.
- `prefers-reduced-motion` turns off pinning, rotation, counters and fades.
- Nothing is hidden without JavaScript.
- GSAP ScrollTrigger drives the pinned scenes. The process timelines use a small
  scroll hook (`lib/useScrollProgress.ts`), so phones never download GSAP.

## Languages

English and Arabic share the same addresses. The header button saves the
visitor's choice in a cookie (`upsworth-lang`, one year) and reloads the page;
`next.config.ts` then serves that language's built page. Without a cookie,
visitors get English. Arabic browsers are offered Arabic once, never switched
automatically.

Because the address is the same, search engines only see English. To have
Arabic pages found on Google, give Arabic its own addresses and `hreflang` tags.

To change wording, edit `messages/en.json` and `messages/ar.json`. Both must have
the same keys.

To add a language:

1. Copy `messages/en.json` to `messages/<code>.json` and translate it.
2. Add the code and its own name in `i18n/config.ts`. Right-to-left is automatic.
3. Optionally add an offer in `content/language.ts`.
4. Add a font in `lib/fonts.ts` if Manrope lacks the letters, with typography
   rules in `app/globals.css` (see "Arabic").

The switcher cycles through the list, so with three or more languages it should
become a menu.

## Deploy

**Vercel:** import the repository, add the environment variables, deploy.
**Netlify:** the same; `netlify.toml` is ready and Next.js is detected.

Check your host's terms for commercial use. Some free plans, including Vercel's
Hobby plan, are for personal projects only.

## Decisions made

- `/v3` is a path, not a subdomain, so it needs no DNS or hosting changes.
- Budget is a free-text question, because price bands would have been invented.
- Orange is never used for text on white (contrast is too low). A darker shade
  (`--c-accent-ink`) is used, and orange buttons have navy text.
- Framer Motion was left out. CSS covers the simple transitions with less code.
- The Draco decoder is served from this site rather than a third-party CDN.

## Footage that plays as you scroll

The hero, the home page services and the logistics, real estate and sourcing
stories show real footage. On desktop it plays forward as the visitor scrolls
(WebGL, `components/footage/`). On phones a short silent clip loops. With reduced
motion, or without WebGL, a still is shown.

To add or replace a clip (needs ffmpeg):

```bash
node scripts/footage.mjs ~/Downloads/truck.mp4 truck --start 2 --end 10
```

Names the site looks for: `dubai` (home hero), `truck` (logistics), `ship`
(sourcing), `building` (real estate). Any name that has not been converted shows
its photograph instead. Pick 6 to 10 seconds of steady, forward motion, with no
logos or number plates in view. Record the clip's source and licence in
IMAGE-CREDITS.md.

## Deploying at /v3 on the main domain

v3 is its own Next.js app, served under the main site's domain (Next.js "multi-zones"):

1. In Vercel, create a project from this repository with **Root Directory** set to `v3`.
   Give it the same environment variables as the main site (`RESEND_API_KEY` and so on).
2. In the main site's Vercel project, set `V3_ORIGIN` to the new project's address,
   for example `https://upsworth-v3.vercel.app` (no trailing slash), then redeploy it.

The main site then forwards `/v3/...` (pages and API routes) and `/v3-static/...`
(scripts, styles, images and footage) to this project. That is why every file in
`public/` sits under `public/v3-static/`, and why `assetPrefix` is set in `next.config.ts`.
