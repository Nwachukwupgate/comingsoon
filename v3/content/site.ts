/**
 * Site-wide settings: launch switch, contact details and feature flags.
 * Copy lives in /messages. Contact facts live here because they are used by
 * links, structured data and the email API as well as by the pages.
 */

/**
 * v3 is the main site, served at "/". Search engines may index it.
 * v2 is still at "/v2", hidden from search engines.
 */
export const launched: boolean = true;

/** Path v3 is served from. Every internal link uses this. */
export const basePath = "";

/** v3's API routes (app/v3/api). They stay under /v3 so they never clash with v2's /api. */
export const apiPath = "/v3/api";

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
