/**
 * Writes studio/seed.ndjson from src/content/defaults.ts, so the CMS starts with the
 * same menu the site already shows. Run: npm run cms:seed
 */
import { writeFileSync } from "node:fs";
import { defaultContent as content } from "../src/content/defaults.ts";

/** Sanity stores "not set" as a missing field, never null. */
const clean = (value) =>
  Array.isArray(value)
    ? value.map(clean)
    : value && typeof value === "object"
      ? Object.fromEntries(
          Object.entries(value)
            .filter(([, inner]) => inner !== null)
            .map(([key, inner]) => [key, clean(inner)]),
        )
      : value;

const documents = (type, items) =>
  items.map(({ slug, ...rest }, i) => ({
    _id: `${type}-${slug}`,
    _type: type,
    slug: { _type: "slug", current: slug },
    order: (i + 1) * 10,
    ...rest,
  }));

/** Sanity wants references instead of slugs, each with its own key. */
const references = (slugs) => slugs.map((slug) => ({ _type: "reference", _ref: `flavour-${slug}`, _key: slug }));

const rows = [
  { _id: "siteSettings", _type: "siteSettings", ...content.settings },
  ...documents("flavour", content.flavours),
  ...documents("format", content.formats).map((row) => ({ ...row, without: references(row.without) })),
  ...documents("extra", content.extras),
  ...documents("outlet", content.outlets).map((row) => ({ ...row, location: row.location && { _type: "geopoint", ...row.location } })),
  ...documents("review", content.reviews),
].map(clean);

writeFileSync(
  new URL("../studio/seed.ndjson", import.meta.url),
  rows.map((row) => JSON.stringify(row)).join("\n") + "\n",
);
console.log(`Wrote ${rows.length} documents to studio/seed.ndjson`);
