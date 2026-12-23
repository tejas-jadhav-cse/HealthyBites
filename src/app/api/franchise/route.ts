import { type Lead, parseLead } from "@/lib/lead";

/**
 * Franchise leads go to an email inbox (Resend) and a Google Sheet (Apps Script web app).
 * Either is enough. With neither configured the form says so instead of losing the lead.
 */
const { RESEND_API_KEY, LEADS_EMAIL_TO, LEADS_EMAIL_FROM, LEADS_SHEET_WEBHOOK, LEADS_SHEET_SECRET } =
  process.env;

const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 5;
const MAX_BODY = 10_000;
/** Per server instance: enough to blunt a script, not a substitute for a firewall rule. */
const hits = new Map<string, number[]>();

function tooMany(ip: string, now: number): boolean {
  const recent = (hits.get(ip) ?? []).filter((at) => now - at < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

async function sendEmail(lead: Lead) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: LEADS_EMAIL_FROM,
      to: LEADS_EMAIL_TO,
      ...(lead.email && { reply_to: lead.email }),
      subject: `Franchise enquiry: ${lead.city}`,
      text: [
        `Name: ${lead.name}`,
        `Phone: +91 ${lead.phone}`,
        `Email: ${lead.email || "not given"}`,
        `City: ${lead.city}`,
        `Has a space: ${lead.space || "not said"}`,
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Resend answered ${response.status}`);
}

async function appendToSheet(lead: Lead) {
  const response = await fetch(LEADS_SHEET_WEBHOOK!, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: LEADS_SHEET_SECRET ?? "", ...lead }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Sheet webhook answered ${response.status}`);
  // Apps Script answers 200 even when it refuses, so read what it says.
  const result = (await response.json().catch(() => null)) as { ok?: boolean } | null;
  if (!result?.ok) throw new Error("Sheet webhook refused the row");
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY) return Response.json({ error: "too-large" }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "bad-json" }, { status: 400 });
  }

  // Honeypot: pretend it worked.
  if (body.website) return Response.json({ ok: true });

  const { lead, errors } = parseLead(body);
  if (Object.keys(errors).length > 0) return Response.json({ errors }, { status: 422 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (tooMany(ip, Date.now())) return Response.json({ error: "slow-down" }, { status: 429 });

  const jobs = [
    RESEND_API_KEY && LEADS_EMAIL_TO && LEADS_EMAIL_FROM ? sendEmail(lead) : null,
    LEADS_SHEET_WEBHOOK ? appendToSheet(lead) : null,
  ].filter((job) => job !== null);
  if (jobs.length === 0) return Response.json({ error: "not-connected" }, { status: 503 });

  const results = await Promise.allSettled(jobs);
  for (const result of results) {
    if (result.status === "rejected") console.error("[franchise]", result.reason);
  }
  // One delivery is enough to call the lead safe.
  const delivered = results.some((result) => result.status === "fulfilled");
  return delivered
    ? Response.json({ ok: true })
    : Response.json({ error: "delivery-failed" }, { status: 502 });
}
