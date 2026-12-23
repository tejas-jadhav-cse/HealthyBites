/**
 * Cuts the sheet of sixteen plates (see-through background, four rows of four) into round pictures
 * for the menu page: node scripts/cut-plates.mjs <sheet>. Plates under 900 pixels wide look soft in front of
 * the wheel, so enlarge a small sheet first (the current ones went through ESRGAN, four times larger).
 */
import sharp from "sharp";

const NAMES = [
  "tandoori", "malai", "afgani", "pudina",
  "masala", "makhani", "kala", "tikka",
  "roti", "gravy", "kurkure", "chaat",
  "chutney", "onion", "mirchi", "coriander",
];
const SIZE = 960;
const EDGE = 10;

const { data, info } = await sharp(process.argv[2]).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;

// Each plate is one island of solid pixels.
const seen = new Uint8Array(width * height);
const solid = (p) => data[p * 4 + 3] > 40;
const islands = [];
for (let start = 0; start < seen.length; start++) {
  if (seen[start] || !solid(start)) continue;
  const pixels = [start];
  seen[start] = 1;
  let [left, right, top, bottom] = [width, 0, height, 0];
  for (let i = 0; i < pixels.length; i++) {
    const p = pixels[i];
    const x = p % width;
    const y = (p - x) / width;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
    for (const next of [x > 0 && p - 1, x < width - 1 && p + 1, y > 0 && p - width, y < height - 1 && p + width]) {
      if (next === false || seen[next] || !solid(next)) continue;
      seen[next] = 1;
      pixels.push(next);
    }
  }
  if (pixels.length > 5000) islands.push({ pixels, left, top, w: right - left + 1, h: bottom - top + 1 });
}
if (islands.length !== NAMES.length) throw new Error(`Found ${islands.length} plates, not ${NAMES.length}`);
const row = (island) => Math.floor(((island.top + island.h / 2) / height) * 4);
islands.sort((a, b) => row(a) - row(b) || a.left - b.left);

await Promise.all(
  islands.map(async ({ pixels, left, top, w, h }, i) => {
    const cut = Buffer.alloc(w * h * 4);
    for (const p of pixels) {
      const to = ((((p - (p % width)) / width - top) * w + (p % width) - left) * 4);
      data.copy(cut, to, p * 4, p * 4 + 3);
      // A crisp rim: the faintest pixels go, the rest close up.
      cut[to + 3] = Math.min(255, Math.max(0, (data[p * 4 + 3] - 40) * 1.3));
    }
    const inner = SIZE - EDGE * 2;
    // The sheet shows them a little flat; a true circle does not wobble when it turns.
    await sharp(cut, { raw: { width: w, height: h, channels: 4 } })
      .resize(inner, inner, { fit: "fill", kernel: "lanczos3" })
      .extend({ top: EDGE, bottom: EDGE, left: EDGE, right: EDGE, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 84, alphaQuality: 90 })
      .toFile(`public/media/plates/${NAMES[i]}.webp`);
  }),
);
