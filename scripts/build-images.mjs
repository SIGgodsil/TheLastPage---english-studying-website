// Turns raw story pictures into the small ink-on-paper files the app serves
// (docs/TASK-IMAGES.md, "Image pipeline"). Runs offline; its outputs are
// committed, so `npm run build` never depends on it.
//
// Usage: npm run images            (every story with an art-src folder)
//        npm run images -- <story-id> [<story-id> …]
//
// Input:  art-src/<story-id>/images.json, a recipe per picture:
//           "<name>": { "file": "x.jpg|png|svg", "role": "cover|scene|photo|square|word",
//                       "crop"?: [left, top, width, height] (fractions of the source),
//                       "position"?: "centre|top|bottom|left|right|attention",
//                       "levels"?: [black, white] (0–1), "gamma"?: number,
//                       "quality"?: WebP quality (default 70; lower it for busy engravings) }
// Output: public/img/<story-id>/<name>-<width>.webp
//         public/img/<story-id>/og.jpg (from the "cover" picture)
//         lib/image-manifest.json
// Every picture needs an entry in content/credits.json, or the script stops.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const ART = join(ROOT, "art-src");
const OUT = join(ROOT, "public", "img");
const MANIFEST = join(ROOT, "lib", "image-manifest.json");

const INK = [0x2b, 0x24, 0x20];
const PAPER = [0xf7, 0xf3, 0xea];
/** The darkest tone is lifted a little above ink, so pictures stay soft on the page. */
const LIFT = 0.05;

/** Shape and file widths for each role. */
const ROLES = {
  cover: { ratio: 3 / 4, widths: [180, 360] },
  scene: { ratio: 3 / 2, widths: [360, 720] },
  photo: { ratio: 4 / 3, widths: [360, 720] },
  square: { ratio: 1, widths: [360, 720] },
  word: { ratio: 1, widths: [120, 240] },
};

const credits = JSON.parse(readFileSync(join(ROOT, "content", "credits.json"), "utf8"));
const stories = JSON.parse(readFileSync(join(ROOT, "content", "stories.json"), "utf8"));
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : { images: {}, og: {} };

const only = process.argv.slice(2);
const storyIds = (existsSync(ART) ? readdirSync(ART, { withFileTypes: true }) : [])
  .filter((d) => d.isDirectory() && existsSync(join(ART, d.name, "images.json")))
  .map((d) => d.name)
  .filter((id) => only.length === 0 || only.includes(id));

const problems = [];

/** Each source file decoded once (SVGs rasterised at 1.5×), reused by every recipe that crops it. */
const decoded = new Map();
async function decode(file) {
  if (!decoded.has(file)) {
    const input = sharp(file, file.endsWith(".svg") ? { density: 108 } : {}).rotate();
    decoded.set(file, await input.png({ compressionLevel: 0 }).toBuffer());
  }
  return decoded.get(file);
}

/** Source image as a sharp pipeline, cropped by the recipe. */
async function source(storyId, recipe) {
  const file = join(ART, storyId, recipe.file);
  if (!existsSync(file)) throw new Error(`missing source file ${recipe.file}`);
  const input = sharp(await decode(file));
  if (!recipe.crop) return input;
  const { width, height } = await input.metadata();
  const [l, t, w, h] = recipe.crop;
  return sharp(await input.extract({
    left: Math.round(l * width),
    top: Math.round(t * height),
    width: Math.round(w * width),
    height: Math.round(h * height),
  }).toBuffer());
}

/** Greyscale pixels → ink-on-paper duotone, as a sharp image. */
async function duotone(pipeline, width, height, recipe) {
  const { data } = await pipeline
    .resize(width, height, { fit: "cover", position: recipe.position ?? "attention" })
    .flatten({ background: "#ffffff" })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const [lo, hi] = recipe.levels ?? [0, 1];
  const gamma = recipe.gamma ?? 1;
  const rgb = Buffer.alloc(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    let g = (data[i] / 255 - lo) / (hi - lo);
    g = Math.min(1, Math.max(0, g)) ** gamma;
    const t = LIFT + g * (1 - LIFT);
    for (let c = 0; c < 3; c++) rgb[i * 3 + c] = Math.round(INK[c] + t * (PAPER[c] - INK[c]));
  }
  return sharp(rgb, { raw: { width, height, channels: 3 } });
}

/** The 1200×630 share card: the cover on the left, the title on paper. */
async function shareCard(storyId, coverPng) {
  const story = stories.find((s) => s.id === storyId);
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <rect width="1200" height="630" fill="#F7F3EA"/>
    <g font-family="Times New Roman, Times, Tinos, serif" fill="#2B2420">
      <text x="600" y="190" font-size="22" letter-spacing="5" fill="#8B2E2E" font-weight="700">THE LAST PAGE</text>
      <text x="600" y="290" font-size="64">${esc(story?.title ?? storyId)}</text>
      <text x="600" y="350" font-size="34" font-style="italic" fill="#6E645B">${esc(story?.titleVi ?? "")}</text>
      <line x1="600" y1="410" x2="700" y2="410" stroke="#DDD3C2" stroke-width="2"/>
      <text x="600" y="460" font-size="26" fill="#6E645B" font-style="italic">Truyện ma kinh điển kể bằng tin nhắn · Tiếng Anh A2–B1</text>
    </g>
  </svg>`;
  const cover = await sharp(coverPng).resize(420, 560, { fit: "cover" }).toBuffer();
  await sharp(Buffer.from(svg))
    .composite([{ input: cover, left: 110, top: 35 }])
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(join(OUT, storyId, "og.jpg"));
}

for (const storyId of storyIds) {
  const recipes = JSON.parse(readFileSync(join(ART, storyId, "images.json"), "utf8"));
  const dir = join(OUT, storyId);
  mkdirSync(dir, { recursive: true });
  const written = new Set();
  decoded.clear();
  // Drop this story's old entries; the ones still in the recipe come back below.
  for (const key of Object.keys(manifest.images)) if (key.startsWith(`${storyId}/`)) delete manifest.images[key];
  delete manifest.og[storyId];

  for (const [name, recipe] of Object.entries(recipes)) {
    const key = `${storyId}/${name}`;
    try {
      if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) throw new Error("name: lowercase, digits, dashes");
      if (!credits[key]) throw new Error("no entry in content/credits.json");
      const role = ROLES[recipe.role];
      if (!role) throw new Error(`unknown role "${recipe.role}"`);

      let largest = null;
      for (const w of role.widths) {
        const h = Math.round(w / role.ratio);
        const img = await duotone(await source(storyId, recipe), w, h, recipe);
        const file = `${name}-${w}.webp`;
        await img.webp({ quality: recipe.quality ?? 70, effort: 6 }).toFile(join(dir, file));
        written.add(file);
        largest = { w, h, img: await img.png().toBuffer() };
      }
      const blur = await sharp(largest.img).resize(16).webp({ quality: 40 }).toBuffer();
      manifest.images[key] = {
        w: largest.w,
        h: largest.h,
        blur: `data:image/webp;base64,${blur.toString("base64")}`,
        widths: role.widths,
      };
      if (name === "cover") {
        const big = await duotone(await source(storyId, recipe), 420, 560, recipe);
        await shareCard(storyId, await big.png().toBuffer());
        written.add("og.jpg");
        manifest.og[storyId] = `/img/${storyId}/og.jpg`;
      }
    } catch (error) {
      problems.push(`${key}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  // Remove files no recipe makes any more.
  for (const file of readdirSync(dir)) if (!written.has(file)) rmSync(join(dir, file));
  console.log(`${storyId}: ${Object.keys(recipes).length} pictures`);
}

const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(MANIFEST, `${JSON.stringify({ images: sorted(manifest.images), og: sorted(manifest.og) }, null, 2)}\n`);

let total = 0;
for (const id of storyIds) for (const f of readdirSync(join(OUT, id))) total += readFileSync(join(OUT, id, f)).length;
console.log(`${storyIds.length} stories, ${(total / 1024).toFixed(0)} KB in public/img`);
if (problems.length) {
  for (const p of problems) console.error(`  ERROR ${p}`);
  process.exit(1);
}
