/** Shared by the form and the API route, so both agree on what a valid lead is. */
export type Lead = {
  name: string;
  phone: string;
  email: string;
  city: string;
  /** Does the visitor already have a shop? */
  space: "yes" | "no" | "";
};

export type LeadErrors = Partial<Record<"name" | "phone" | "email" | "city", true>>;

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/** Accepts "+91 98…", "098…" and "98…"; returns ten digits or "". */
export function normalisePhone(value: string): string {
  const digits = value.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : "";
}

export function parseLead(input: Record<string, unknown>): { lead: Lead; errors: LeadErrors } {
  const lead: Lead = {
    name: text(input.name, 80),
    phone: normalisePhone(text(input.phone, 24)),
    email: text(input.email, 120),
    city: text(input.city, 80),
    space: input.space === "yes" || input.space === "no" ? input.space : "",
  };
  const errors: LeadErrors = {};
  if (lead.name.length < 2) errors.name = true;
  if (!lead.phone) errors.phone = true;
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.email = true;
  if (lead.city.length < 2) errors.city = true;
  return { lead, errors };
}
