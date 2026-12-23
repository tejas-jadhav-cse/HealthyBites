import { describe, expect, it } from "vitest";
import { defaultContent } from "@/content/defaults";
import type { DayHours, FormatSlug } from "@/content/types";
import { fill, localePath } from "@/i18n";
import { en } from "@/i18n/en";
import { hi } from "@/i18n/hi";
import { mr } from "@/i18n/mr";
import { formatTime, hoursSummary, openStatus } from "./hours";
import { normalisePhone, parseLead } from "./lead";
import { addressLine, directionsUrl, displayPhone, orderLinks, whatsappUrl } from "./order";
import { barePath } from "./paths";
import { flavoursIn, priceFor } from "./price";
import { menuSchema, restaurantSchema } from "./seo";

const { flavours, formats, outlets } = defaultContent;
const flavour = (slug: string) => flavours.find((item) => item.slug === slug)!;
const format = (slug: FormatSlug) => formats.find((item) => item.slug === slug)!;

describe("menu board", () => {
  it("has 20 flavours as chaap and 19 in every other format", () => {
    const names = (slug: FormatSlug) => flavoursIn(format(slug), flavours).map((item) => item.slug);
    expect(formats).toHaveLength(6);
    expect(names("chaap")).toHaveLength(20);
    expect(names("chaap")).toEqual(expect.arrayContaining(["kala", "kurkure"]));
    expect(names("chaap")).not.toContain("barbeque");
    for (const { slug } of formats.slice(1)) {
      expect(names(slug)).toHaveLength(19);
      expect(names(slug)).toContain("barbeque");
      expect(names(slug)).not.toContain("kala");
      expect(names(slug)).not.toContain("kurkure");
    }
  });

  it("carries the taste notes from the board", () => {
    const tags = Object.fromEntries(flavours.map(({ slug, tag }) => [slug, tag]));
    expect(tags).toMatchObject({ malai: "creamMild", afgani: "creamNonSpicy", irani: "spicyCreamy", kala: "tangy", kurkure: "tangyCrispy" });
  });

  it("prices chaap like the board", () => {
    expect(priceFor(format("chaap"), flavour("tandoori"))).toEqual({ half: 150, full: 260 });
    for (const slug of ["malai", "afgani", "irani", "khalifa"]) {
      expect(priceFor(format("chaap"), flavour(slug))).toEqual({ half: 150, full: 280 });
    }
    expect(priceFor(format("chaap"), flavour("cheese"))).toEqual({ half: 170, full: 280 });
  });

  it("prices wraps as one size", () => {
    expect(priceFor(format("wrap"), flavour("masala"))).toEqual({ half: null, full: 120 });
    expect(priceFor(format("wrap"), flavour("malai"))?.full).toBe(130);
    expect(priceFor(format("wrap"), flavour("cheese"))?.full).toBe(140);
  });

  it("never guesses a price that was cut off in the photo", () => {
    for (const slug of ["mushroom", "paneer-tikka", "stuff-chaap"] as const) {
      expect(priceFor(format(slug), flavour("masala"))).toBeNull();
    }
  });
});

describe("opening hours", () => {
  const every = (hours: DayHours) => ({ hours: Array.from({ length: 7 }, () => hours) });
  // 2026-12-22 is a Tuesday. IST is UTC+5:30.
  const ist = (time: string, day = 22) => new Date(`2026-12-${day}T${time}:00+05:30`);

  it("follows the hours the owner confirmed, and stays unknown where there are none", () => {
    const [collegeRoad, indiraNagar] = outlets;
    expect(openStatus(indiraNagar, new Date())).toEqual({ state: "unknown" });
    // Monday 21 December 2026, noon in Nashik: closed all day, so Tuesday at six.
    expect(openStatus(collegeRoad, new Date("2026-12-21T06:30:00Z"))).toMatchObject({ state: "opens-later", day: 2, at: "18:00" });
    // Tuesday closes half an hour earlier than the rest of the week.
    expect(openStatus(collegeRoad, new Date("2026-12-22T14:30:00Z"))).toEqual({ state: "open", until: "22:30" });
    expect(hoursSummary(collegeRoad, en)).toBe("Mon Closed, Tue 6:00 PM–10:30 PM, Wed–Sun 6:00 PM–11:00 PM");
  });

  it("knows open, before opening and after closing", () => {
    const shop = every({ open: "11:00", close: "22:30" });
    expect(openStatus(shop, ist("11:00"))).toEqual({ state: "open", until: "22:30" });
    expect(openStatus(shop, ist("10:59"))).toEqual({ state: "opens-today", at: "11:00" });
    expect(openStatus(shop, ist("22:30"))).toEqual({ state: "opens-later", at: "11:00", day: 3 });
  });

  it("handles closing after midnight", () => {
    const shop = every({ open: "18:00", close: "01:00" });
    expect(openStatus(shop, ist("23:59"))).toEqual({ state: "open", until: "01:00" });
    expect(openStatus(shop, ist("00:30"))).toEqual({ state: "open", until: "01:00" });
    expect(openStatus(shop, ist("01:00"))).toEqual({ state: "opens-today", at: "18:00" });
  });

  it("skips a weekly day off", () => {
    const hours: DayHours[] = every({ open: "18:00", close: "22:00" }).hours;
    hours[3] = null;
    expect(openStatus({ hours }, ist("22:10"))).toEqual({ state: "opens-later", at: "18:00", day: 4 });
    expect(openStatus({ hours: Array(7).fill(null) }, ist("12:00"))).toEqual({ state: "closed" });
  });

  it("merges equal days, Monday first", () => {
    const hours: DayHours[] = every({ open: "11:00", close: "22:30" }).hours;
    expect(hoursSummary({ hours }, en)).toBe("Every day 11:00 AM–10:30 PM");
    hours[0] = null;
    expect(hoursSummary({ hours }, en)).toBe("Mon–Sat 11:00 AM–10:30 PM, Sun Closed");
    expect(hoursSummary({ hours: null }, en)).toBeNull();
  });

  it("formats times", () => {
    expect(["00:05", "12:00", "22:30"].map(formatTime)).toEqual(["12:05 AM", "12:00 PM", "10:30 PM"]);
  });
});

describe("ordering", () => {
  it("only links the channels the owner has given us", () => {
    const { settings } = defaultContent;
    const [collegeRoad, indiraNagar] = outlets;
    expect(orderLinks(settings, collegeRoad)).toEqual({
      zomato: "https://www.zomato.com/nashik/healthy-bites-college-road",
      swiggy: "https://www.swiggy.com/city/nashik/healthy-bites-ramdas-colony-college-road-rest330144",
      whatsapp: expect.stringMatching(/^https:\/\/wa\.me\/919011967844\?text=/),
      call: "tel:+919011967844",
    });
    expect(orderLinks(settings, indiraNagar)).toMatchObject({ swiggy: null, call: null });
    expect(orderLinks({ ...settings, whatsapp: null }, indiraNagar).whatsapp).toBeNull();
  });

  it("sends people to the right door", () => {
    const [collegeRoad, indiraNagar] = outlets;
    expect(directionsUrl(collegeRoad)).toContain("destination_place_id=ChIJa2gpX5nr3TsR9imA_KSWEAQ");
    expect(directionsUrl(indiraNagar)).toBeNull();
    expect(addressLine(collegeRoad, "?")).toBe("Opp. Dairy Don ice cream, Yeolekar Mala, College Road, Nashik 422005");
    expect(addressLine(indiraNagar, "Full address")).toBe("[Full address], Nashik");
  });

  it("builds a WhatsApp link", () => {
    expect(whatsappUrl("+91 90000 00000", "a & b\nc")).toBe("https://wa.me/919000000000?text=a%20%26%20b%0Ac");
    expect(displayPhone("+919000000000")).toBe("+91 90000 00000");
  });
});

describe("franchise leads", () => {
  it("accepts the ways people type a mobile number", () => {
    for (const typed of ["9876543210", "+91 98765 43210", "098765-43210", "91 9876543210"]) {
      expect(normalisePhone(typed)).toBe("9876543210");
    }
    for (const typed of ["12345", "1234567890", "98765432101", ""]) expect(normalisePhone(typed)).toBe("");
  });

  it("reports what is wrong and survives junk", () => {
    expect(parseLead({ name: "A", phone: "1", email: "x@", city: "" }).errors).toEqual({
      name: true,
      phone: true,
      email: true,
      city: true,
    });
    expect(parseLead({ name: 5, phone: null }).errors.name).toBe(true);
    expect(parseLead({ name: "Asha", phone: "9876543210", city: "Pune" }).errors).toEqual({});
    expect(parseLead({ space: "yes" }).lead.space).toBe("yes");
    expect(parseLead({ space: "=HACK()" }).lead.space).toBe("");
  });
});

describe("languages and paths", () => {
  // Headlines may break into fewer or more lines from one language to the next.
  const HEADLINES = new Set(["lines", "whole", "door", "title", "photos", "band", "formTitle", "collage", "head", "workTitle"]);
  const shape = (value: unknown): unknown =>
    Array.isArray(value)
      ? value.map(shape)
      : value && typeof value === "object"
        ? Object.fromEntries(Object.entries(value).sort().map(([key, inner]) => [key, HEADLINES.has(key) && Array.isArray(inner) ? "headline" : shape(inner)]))
        : typeof value;

  it("has every string in every language", () => {
    expect(shape(hi)).toEqual(shape(en));
    expect(shape(mr)).toEqual(shape(en));
    // This one stands on the edge between two sections, so it needs exactly two lines.
    for (const t of [en, mr, hi]) expect(t.board.lines).toHaveLength(2);
  });

  it("maps between rewritten and visible paths", () => {
    expect(["/", "/en", "/mr", "/menu", "/en/menu", "/hi/outlets/x"].map(barePath)).toEqual([
      "/", "/", "/", "/menu", "/menu", "/outlets/x",
    ]);
    expect([localePath("en", "/menu"), localePath("mr"), localePath("hi", "/menu")]).toEqual([
      "/menu", "/mr", "/hi/menu",
    ]);
    expect(fill("till {time}", { time: "9" })).toBe("till 9");
  });
});

describe("house rules for copy", () => {
  const strings = (value: unknown): string[] =>
    typeof value === "string" ? [value] : value && typeof value === "object" ? Object.values(value).flatMap(strings) : [];
  const headlines = (t: typeof en) => [
    t.hero.lines, t.intro.lines, t.award.lines, t.board.lines, t.board.whole, t.social.lines, t.teaser.lines,
    t.order.lines, t.order.door, t.menuPage.lines, t.menuPage.title, t.menuPage.photos, t.outletsPage.lines,
    t.outletsPage.title, t.franchisePage.lines, t.franchisePage.title, t.franchisePage.band,
    t.franchisePage.formTitle, t.franchisePage.collage, t.storyPage.lines, t.storyPage.title,
    t.storyPage.workTitle, t.storyPage.photos, t.notFound.title, [t.nearest.title], [t.menuPage.extras],
  ];

  it("keeps every headline to six words", () => {
    for (const t of [en, mr, hi]) {
      for (const lines of headlines(t)) expect(lines.join(" ").split(/\s+/).length, lines.join(" ")).toBeLessThanOrEqual(6);
    }
  });

  it("keeps the banned words out", () => {
    expect(strings(en).filter((text) => /elevat|experienc|journey|culinary|indulg|delight|craft|unleash|seamless|savou?r/i.test(text))).toEqual([]);
  });

  it("uses no emoji", () => {
    expect([en, mr, hi].flatMap(strings).filter((text) => /\p{Extended_Pictographic}/u.test(text.replace(/[©®]/g, "")))).toEqual([]);
  });
});

describe("structured data", () => {
  it("leaves out what we do not know", () => {
    const schema = restaurantSchema(outlets[0], defaultContent);
    expect(schema.openingHoursSpecification).toHaveLength(6);
    // Google does not allow its own reviews to be marked up as ours.
    expect(schema).not.toHaveProperty("aggregateRating");
    const second = restaurantSchema(outlets[1], defaultContent);
    for (const key of ["geo", "hasMap", "telephone", "openingHoursSpecification"]) expect(second).not.toHaveProperty(key);
    expect(second.address).not.toHaveProperty("streetAddress");
    const mushrooms = menuSchema(defaultContent, en).hasMenuSection.find((s) => s.name === "Mushroom")!;
    expect(mushrooms.hasMenuItem.every((item) => !("offers" in item))).toBe(true);
  });
});
