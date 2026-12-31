import { validate, type Enquiry } from "@/lib/enquiry";

/**
 * Where enquiries go is undecided. Until this is written, the form tells the
 * visitor plainly that nothing was sent. Return true only after delivery.
 */
async function deliver(_enquiry: Enquiry): Promise<boolean> {
  return false;
}

const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "invalid" }, { status: 400 });

  const enquiry = { name: text(body.name), email: text(body.email), message: text(body.message) };
  const errors = validate(enquiry);
  if (Object.keys(errors).length) return Response.json({ errors }, { status: 400 });

  if (!(await deliver(enquiry))) return Response.json({ error: "not-connected" }, { status: 503 });
  return Response.json({ ok: true });
}
