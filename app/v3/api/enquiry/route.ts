import en from "@v3/messages/en.json";
import { detailFields } from "@v3/lib/enquiry";
import { enquirySchema, fieldErrors } from "@v3/lib/enquirySchema";
import { sendToCompany } from "@v3/lib/mail";

const MAX_BYTES = 20_000;
const clean = (v: string) => v.replace(/[\r\n]+/g, " ").trim();

export async function POST(request: Request) {
  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BYTES) return Response.json({ ok: false, error: "tooLong" }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return Response.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  // Honeypot: people never see this field. Answer as if it worked.
  if (body && typeof body === "object" && (body as { website?: string }).website) {
    return Response.json({ ok: true });
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ ok: false, errors: fieldErrors(parsed.error) }, { status: 400 });
  }

  const v = parsed.data;
  const labels = en.form.fields as Record<string, string>;
  const options = en.form.options as Record<string, string>;
  const serviceName = en.form.service[v.service];
  const lines = [
    `Service: ${serviceName}`,
    ...detailFields[v.service]
      .filter((f) => v.details[f.name]?.trim())
      .map((f) => `${labels[f.name]}: ${f.options ? options[v.details[f.name]] : v.details[f.name].trim()}`),
    "",
    `Name: ${clean(v.name)}`,
    `Email: ${v.email}`,
    `Phone: ${v.phone}`,
    `Preferred contact: ${options[v.method]}`,
    "",
    "Message:",
    v.message || "(none)",
    "",
    `Sent from: ${v.page || "unknown page"}`,
    `Site language: ${v.locale === "ar" ? "Arabic" : "English"}`,
  ];

  const sent = await sendToCompany({
    replyTo: v.email,
    subject: clean(`Website enquiry: ${serviceName}, ${v.name}`),
    text: lines.join("\n"),
  });
  if (sent.ok) return Response.json({ ok: true });
  return Response.json({ ok: false, error: "unavailable" }, { status: sent.reason === "failed" ? 502 : 503 });
}
