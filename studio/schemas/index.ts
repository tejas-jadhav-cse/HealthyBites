import { defineArrayMember, defineField, defineType } from "sanity";

/*
 * Mirrors src/content/types.ts in the website. Leave a field empty when the answer is
 * not known yet: the site then shows a [PLACEHOLDER] instead of a wrong fact.
 */

const FORMATS = [
  { title: "Chaap", value: "chaap" },
  { title: "Stuff chaap", value: "stuff-chaap" },
  { title: "Mushroom", value: "mushroom" },
  { title: "Paneer tikka", value: "paneer-tikka" },
  { title: "Mixed paneer + chaap", value: "mixed" },
  { title: "Wrap", value: "wrap" },
];
const TAGS = [
  { title: "Spicy", value: "spicy" },
  { title: "Cream dish, less spicy", value: "creamMild" },
  { title: "Non-spicy cream", value: "creamNonSpicy" },
  { title: "Spicy / creamy", value: "spicyCreamy" },
  { title: "Tangy / spicy", value: "tangySpicy" },
  { title: "Sour / tangy / spicy", value: "sourTangySpicy" },
  { title: "Minty / spicy", value: "mintySpicy" },
  { title: "Pudina mint", value: "pudinaMint" },
  { title: "Tossed island sauce", value: "islandSauce" },
  { title: "With grated cheese", value: "gratedCheese" },
  { title: "Peri peri flavour", value: "periPeri" },
  { title: "Tangy", value: "tangy" },
  { title: "Tangy / crispy, medium spicy", value: "tangyCrispy" },
];

const order = defineField({ name: "order", title: "Position in the list", type: "number", initialValue: 100 });
const slug = (source: string) =>
  defineField({
    name: "slug",
    type: "slug",
    options: { source },
    description: "Used in links. Do not change it after launch.",
    validation: (rule) => rule.required(),
  });

const price = defineType({
  name: "price",
  title: "Price",
  type: "object",
  options: { columns: 2 },
  fields: [
    defineField({ name: "half", title: "Half (₹)", type: "number", validation: (rule) => rule.min(0).integer() }),
    defineField({
      name: "full",
      title: "Full, or the only size (₹)",
      type: "number",
      validation: (rule) => rule.min(0).integer(),
    }),
  ],
});

const dayHours = defineType({
  name: "dayHours",
  title: "Day",
  type: "object",
  options: { columns: 2 },
  validation: (rule) =>
    rule.custom((day: { open?: string; close?: string; closed?: boolean } | undefined) =>
      !day || day.closed || (day.open && day.close) ? true : "Fill in both times, or tick closed",
    ),
  fields: [
    ...["open", "close"].map((name) =>
      defineField({
        name,
        type: "string",
        description: "24-hour, like 22:30",
        validation: (rule) => rule.regex(/^([01]\d|2[0-3]):[0-5]\d$/, { name: "HH:MM, for example 22:30" }),
      }),
    ),
    defineField({ name: "closed", title: "Closed all day", type: "boolean", initialValue: false }),
  ],
});

const flavour = defineType({
  name: "flavour",
  title: "Flavour",
  type: "document",
  orderings: [{ title: "Menu order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  fields: [
    defineField({ name: "name", title: "Name on the board", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "nameDeva",
      title: "Name in Devanagari",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    slug("name"),
    defineField({ name: "tag", title: "Taste tag", type: "string", options: { list: TAGS }, validation: (rule) => rule.required() }),
    order,
  ],
  preview: { select: { title: "name", subtitle: "tag" } },
});

const format = defineType({
  name: "format",
  title: "Format and prices",
  type: "document",
  orderings: [{ title: "Menu order", name: "order", by: [{ field: "order", direction: "asc" }] }],
  fields: [
    defineField({
      name: "slug",
      title: "Format",
      type: "slug",
      description: `One of: ${FORMATS.map((item) => item.value).join(", ")}`,
      validation: (rule) =>
        rule
          .required()
          .custom((value) => FORMATS.some((item) => item.value === value?.current) || "Use one of the listed formats"),
    }),
    defineField({
      name: "without",
      title: "Flavours not sold in this format",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "flavour" }] })],
    }),
    defineField({
      name: "sizes",
      type: "string",
      options: { list: [{ title: "Half and full", value: "half-full" }, { title: "One size", value: "single" }], layout: "radio" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "prices",
      type: "object",
      description: "Leave the whole group empty if the prices are not known.",
      fields: [
        defineField({ name: "default", title: "Most flavours", type: "price", validation: (rule) => rule.required() }),
        defineField({ name: "rich", title: "Malai, Afgani, Irani, Khalifa", type: "price", validation: (rule) => rule.required() }),
        defineField({ name: "cheese", title: "Cheese", type: "price", validation: (rule) => rule.required() }),
      ],
    }),
    order,
  ],
  preview: { select: { title: "slug.current", full: "prices.default.full" }, prepare: ({ title, full }) => ({ title, subtitle: full ? `from ₹${full} full` : "Prices missing" }) },
});

const extra = defineType({
  name: "extra",
  title: "Extra",
  type: "document",
  fields: [
    defineField({
      name: "slug",
      type: "slug",
      description: "rumali-roti, extra-cheese or extra-cream",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "price", title: "Price (₹)", type: "number", validation: (rule) => rule.min(0).integer() }),
    order,
  ],
  preview: { select: { title: "slug.current", subtitle: "price" } },
});

const outlet = defineType({
  name: "outlet",
  title: "Outlet",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    slug("name"),
    defineField({ name: "city", type: "string", initialValue: "Nashik", validation: (rule) => rule.required() }),
    defineField({ name: "address", description: "Without the city and PIN code", type: "string" }),
    defineField({ name: "postalCode", title: "PIN code", type: "string", validation: (rule) => rule.regex(/^\d{6}$/, { name: "six digits" }) }),
    defineField({ name: "phone", description: "With country code: +919876543210", type: "string", validation: (rule) => rule.regex(/^\+91\d{10}$/, { name: "+91 and ten digits" }) }),
    defineField({ name: "zomato", title: "Zomato link", type: "url" }),
    defineField({ name: "swiggy", title: "Swiggy link", type: "url" }),
    defineField({ name: "mapUrl", title: "Google listing", description: "In Google Maps, open the shop, then Share → Copy link.", type: "url" }),
    defineField({
      name: "mapEmbed",
      title: "Google map on the site",
      description: 'In Google Maps on a computer: Share → Embed a map. Paste only the address between src=" and the next ".',
      type: "url",
      validation: (rule) =>
        rule.custom((value) => !value || value.startsWith("https://www.google.com/maps/embed?") || "It starts with https://www.google.com/maps/embed?"),
    }),
    defineField({ name: "placeId", title: "Google Place ID", description: "Starts with ChIJ. Makes Directions lead to the door.", type: "string" }),
    defineField({
      name: "hours",
      title: "Opening hours",
      description: "Exactly seven rows, Sunday first. Leave empty until confirmed.",
      type: "array",
      of: [defineArrayMember({ type: "dayHours" })],
      validation: (rule) =>
        rule.custom((rows) => !rows || rows.length === 0 || rows.length === 7 || "Add all seven days, Sunday first"),
    }),
    defineField({
      name: "location",
      title: "Pin on the map of Maharashtra",
      description: "In Google Maps, right-click the shop: the first line is latitude, longitude.",
      type: "geopoint",
    }),
    defineField({ name: "confirmed", title: "Owner has checked address and phone", type: "boolean", initialValue: false }),
    order,
  ],
  preview: { select: { title: "name", subtitle: "address" } },
});

const review = defineType({
  name: "review",
  title: "Google review",
  type: "document",
  fields: [
    defineField({ name: "name", description: "As shown on Google", type: "string", validation: (rule) => rule.required() }),
    slug("name"),
    defineField({ name: "text", description: "Word for word. To shorten it, leave out whole sentences.", type: "text", rows: 4, validation: (rule) => rule.required().max(220) }),
    defineField({ name: "score", description: "The reviewer's own score, e.g. Food 5/5", type: "string" }),
    order,
  ],
  preview: { select: { title: "name", subtitle: "text" } },
});

const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "whatsapp", title: "WhatsApp ordering number", description: "Digits with country code: 919876543210", type: "string", validation: (rule) => rule.regex(/^\d{11,14}$/, { name: "digits only, with country code" }) }),
    defineField({ name: "instagram", title: "Instagram handle", type: "string" }),
    defineField({
      name: "rating",
      title: "Google rating",
      description: "Copy it from the Google listing now and then; it does not update itself.",
      type: "object",
      options: { columns: 2 },
      fields: [
        defineField({ name: "value", type: "number", validation: (rule) => rule.required().min(1).max(5) }),
        defineField({ name: "count", title: "Number of reviews", type: "number", validation: (rule) => rule.required().min(1).integer() }),
      ],
    }),
    defineField({ name: "fssai", title: "FSSAI licence number", type: "string", validation: (rule) => rule.regex(/^\d{14}$/, { name: "14 digits" }) }),
    defineField({ name: "bestsellers", type: "array", of: [defineArrayMember({ type: "reference", to: [{ type: "flavour" }] })], validation: (rule) => rule.max(4) }),
    defineField({ name: "team", title: "First names of the tandoor team, left to right", type: "array", of: [defineArrayMember({ type: "string" })], validation: (rule) => rule.max(4) }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const schemaTypes = [siteSettings, flavour, format, extra, outlet, review, price, dayHours];
