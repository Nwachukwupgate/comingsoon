import { callingCountries, defaultCallingCountry } from "./countries";

/** Shared by the forms and the API. Error values are keys in `form.errors`. */
export const serviceOptions = ["project", "logistics", "realEstate", "sourcing", "procurement", "other"] as const;
export type ServiceOption = (typeof serviceOptions)[number];
export const contactMethods = ["call", "whatsapp", "email"] as const;

/**
 * Accepts international numbers (+234 803..., 0044...) and national formats
 * for the selected country (050 123 4567, 0803 123 4567, 020 7946 0958).
 * National trunk prefixes are removed and the country's calling code is added.
 */
export function normalisePhone(value: string, country = defaultCallingCountry) {
  let v = value.replace(/[^\d+]/g, "");
  if (v.startsWith("00")) v = `+${v.slice(2)}`;
  if (v.startsWith("+")) return v;
  const dial = callingCountries.find((c) => c.code === country.toUpperCase())?.dial ?? "971";
  if (v.startsWith(dial) && v.length >= dial.length + 7) return `+${v}`;
  v = v.replace(/^0+/, "");
  return v ? `+${dial}${v}` : v;
}

/** Step 2 fields per service. `required` ones must be filled in. */
export type DetailField = { name: string; required?: boolean; kind?: "textarea"; options?: string[]; hint?: string };
export const detailFields: Record<ServiceOption, DetailField[]> = {
  project: [
    { name: "projectNeed", required: true, options: ["inspection", "support", "maintenance", "handling", "notSure"] },
    { name: "projectLocation" },
    { name: "projectStage", options: ["planning", "underway", "closing"] },
  ],
  logistics: [
    { name: "budget", hint: "budget" },
    { name: "truckType", options: ["dryBox", "chiller", "van", "heavyDuty", "notSure"] },
    { name: "timeline" },
  ],
  realEstate: [
    { name: "propertyGoal", required: true, options: ["offPlan", "secondary", "manage", "resale", "notSure"] },
    { name: "budget", hint: "budget" },
    { name: "area" },
  ],
  sourcing: [
    { name: "item", required: true },
    { name: "specification", kind: "textarea", hint: "specification" },
    { name: "quantity", required: true },
    { name: "destination", required: true },
  ],
  procurement: [
    {
      name: "procurementNeed",
      required: true,
      options: ["supplierSearch", "rfq", "purchaseOrder", "contractSupport", "delivery", "notSure"],
    },
    { name: "item", required: true },
    { name: "specification", kind: "textarea", hint: "specification" },
    { name: "quantity", required: true },
    { name: "destination", required: true },
    { name: "neededBy", hint: "neededBy" },
  ],
  other: [{ name: "subject", required: true }],
};

/** Validates step 2 for a service. Returns { field: errorKey }. */
export function detailErrors(service: ServiceOption, details: Record<string, string>) {
  const errors: Record<string, string> = {};
  for (const f of detailFields[service]) {
    const value = (details[f.name] ?? "").trim();
    if (f.required && !value) errors[f.name] = "required";
    else if (value.length > 1000) errors[f.name] = "tooLong";
    else if (value && f.options && !f.options.includes(value)) errors[f.name] = "required";
  }
  return errors;
}
