// Writes each story's SVG drawings from its art-src/<story-id>/draw.mjs.
// Usage: node art-src/_kit/draw.mjs [<story-id> …]   (then: npm run images)

import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ART = join(process.cwd(), "art-src");
const only = process.argv.slice(2);
const ids = readdirSync(ART, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("_") && existsSync(join(ART, d.name, "draw.mjs")))
  .map((d) => d.name)
  .filter((id) => only.length === 0 || only.includes(id));

for (const id of ids) {
  const { default: drawings } = await import(pathToFileURL(join(ART, id, "draw.mjs")).href);
  for (const [name, svg] of Object.entries(drawings)) writeFileSync(join(ART, id, `${name}.svg`), svg);
  console.log(`${id}: ${Object.keys(drawings).length} drawings`);
}
