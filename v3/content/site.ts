/**
 * Site-wide settings: launch switch, contact details and feature flags.
 * Copy lives in /messages. Contact facts live here because they are used by
 * links, structured data and the email API as well as by the pages.
 */

/**
 * LAUNCH SWITCH
 * false: the coming soon page stays at "/", the v3 site is at "/v3" and is
 *        hidden from search engines.
 * true:  the v3 site moves to "/", "/v3/..." redirects to it, and search
 *        engines may index it.
 */
export const launched: boolean = false;

/** Path the marketing site is served from. Every internal link uses this. */
export const basePath = launched ? "" : "/v3";

/** Where this site's own files live: scripts, styles, images and footage.
    v3 shares its domain with the main site, so they sit under their own
    prefix rather than "/". The main site forwards it here (see ../next.config.ts). */
export const filesPath = "/v3-static";

export const site = {
  name: "Upsworth PMS",
  legalName: "Upsworth Project Management Services",
  url: "https://www.upsworth-pms.com",
  email: "info@upsworth-pms.com",
  phones: [
    { display: "+971 54 751 0211", tel: "+971547510211" },
    { display: "+971 58 280 1022", tel: "+971582801022" },
  ],
  whatsapp: "971547510211",
  address: {
    // The address shown on pages is in messages/<locale>.json (common.addressLine1).
    street: "Office 408, Elite Business Center, Al Barsha 1",
    city: "Dubai",
    country: "AE",
  },
  mapQuery: "Elite Business Center, Al Barsha 1, Dubai",
  social: [
    { name: "Instagram", url: "https://www.instagram.com/upsworth_project_management" },
    { name: "Facebook", url: "https://www.facebook.com/share/19grDZyaam/" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/upsworth-project-management-services-a25667350" },
  ],
  /** Footer credit, "Designed & built by ...". Hidden while `name` is empty. */
  credit: { name: "" as string, url: "" as string },
} as const;

export const features = {
  /** Shows the "Investor Login" link in the header. For the future portal. */
  investorLogin: false,
  investorLoginUrl: "/investor",
} as const;
