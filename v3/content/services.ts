/** The five services. `image` is the photograph used on cards, page heroes and still fallbacks. Text is in messages/<locale>.json under `services.<key>`. */
export const services = [
  { key: "project", slug: "project-management", image: "/v3-static/images/service-project.webp" },
  { key: "logistics", slug: "logistics-investment", image: "/v3-static/images/service-logistics.webp" },
  { key: "realEstate", slug: "real-estate", image: "/v3-static/images/service-real-estate.webp" },
  { key: "sourcing", slug: "sourcing-shipping", image: "/v3-static/images/service-sourcing.webp" },
  { key: "procurement", slug: "procurement", image: "/v3-static/images/service-procurement.webp" },
] as const;

/** Filmed footage for a service, converted with scripts/footage.mjs. Others use their photograph. */
export const serviceFootage: Partial<Record<(typeof services)[number]["key"], string>> = { logistics: "truck", sourcing: "ship" };

export type ServiceKey = (typeof services)[number]["key"];

export const servicePath = (key: ServiceKey) =>
  `/services/${services.find((s) => s.key === key)!.slug}`;
