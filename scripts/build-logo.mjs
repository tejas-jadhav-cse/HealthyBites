// npm run logo -- "path/to/logo.jpg"
// Takes the black background off the owner's logo file and changes nothing else:
// every pixel inside the artwork keeps its colour. Also makes the browser-tab and home-screen icons.
// A file that is already see-through can go straight to public/media/logo.png.
import sharp from "sharp";

const [source] = process.argv.slice(2);
if (!source) throw new Error('Usage: npm run logo -- "path/to/logo.jpg"');

const { data, info } = await sharp(source).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width, height } = info;
const total = width * height;
// The logo has only yellow, red and maroon in it, so red alone tells artwork from black.
const red = new Uint8Array(total);
for (let i = 0; i < total; i++) red[i] = data[i * 3];

const BLACK = 30; // JPEG noise stays below this
const RIM = 3; // soft edge, in pixels
const MAROON = [107, 0, 8];

/** Background: black that reaches the picture's edge, plus the holes in letters such as D, a and B. */
const background = new Uint8Array(total);
const seen = new Uint8Array(total);
for (let start = 0; start < total; start++) {
  if (seen[start] || red[start] >= BLACK) continue;
  const patch = [start];
  seen[start] = 1;
  for (let k = 0; k < patch.length; k++) {
    const i = patch[k];
    const x = i % width;
    for (const j of [x > 0 ? i - 1 : -1, x < width - 1 ? i + 1 : -1, i - width, i + width]) {
      if (j >= 0 && j < total && !seen[j] && red[j] < BLACK) {
        seen[j] = 1;
        patch.push(j);
      }
    }
  }
  // Specks inside the lettering are shading, not holes.
  if (patch.length > 40) for (const i of patch) background[i] = 1;
}

const near = (i, radius, test) => {
  const x0 = i % width;
  const y0 = (i - x0) / width;
  let best = -1;
  let bestDistance = Infinity;
  for (let y = Math.max(0, y0 - radius); y <= Math.min(height - 1, y0 + radius); y++) {
    for (let x = Math.max(0, x0 - radius); x <= Math.min(width - 1, x0 + radius); x++) {
      const distance = (x - x0) ** 2 + (y - y0) ** 2;
      if (distance <= radius * radius && distance < bestDistance && test(y * width + x)) {
        best = y * width + x;
        bestDistance = distance;
      }
    }
  }
  return best;
};

const rim = new Uint8Array(total);
for (let i = 0; i < total; i++) if (!background[i] && near(i, RIM, (j) => background[j]) >= 0) rim[i] = 1;

const out = Buffer.alloc(total * 4);
for (let i = 0; i < total; i++) {
  if (background[i]) continue;
  let colour = [data[i * 3], data[i * 3 + 1], data[i * 3 + 2]];
  let alpha = 1;
  if (rim[i]) {
    // An edge pixel is artwork mixed with black: take the colour from just inside, and the mix as see-through.
    const inside = near(i, RIM + 2, (j) => !background[j] && !rim[j]);
    colour = inside >= 0 ? [data[inside * 3], data[inside * 3 + 1], data[inside * 3 + 2]] : MAROON;
    alpha = Math.min(1, red[i] / colour[0]);
  }
  out.set([...colour, Math.round(alpha * 255)], i * 4);
}

await sharp(out, { raw: { width, height, channels: 4 } }).trim({ background: "#00000000", threshold: 1 }).png({ compressionLevel: 9 }).toFile("public/media/logo.png");

/** The whole logo on a cream square. */
const icon = (size, file) =>
  sharp("public/media/logo.png")
    .resize({ width: Math.round(size * 0.9), height: Math.round(size * 0.9), fit: "inside" })
    .toBuffer()
    .then((logo) =>
      sharp({ create: { width: size, height: size, channels: 3, background: "#f8eedb" } }).composite([{ input: logo }]).png({ palette: true }).toFile(file),
    );
await icon(96, "src/app/icon.png");
await icon(180, "src/app/apple-icon.png");

const made = await sharp("public/media/logo.png").metadata();
console.log(`public/media/logo.png, ${made.width} x ${made.height}: put these numbers in src/content/shots.ts`);
