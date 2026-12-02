// Story images (docs/TASK-IMAGES.md). The manifest is made offline by
// scripts/build-images.mjs and lists which files exist, so the app never asks
// for a missing one: an unknown key is simply skipped, and the line shows as
// it always has.
//
// Server-side helpers: routes pick the few images a screen needs and pass them
// to client components as props, so the whole manifest never reaches the browser.

import manifest from "./image-manifest.json" with { type: "json" };
import type { Glossary } from "./vocab.ts";
import type { Page, StoryMeta } from "./schema.ts";

type ManifestEntry = { w: number; h: number; blur: string; widths: number[] };
type Manifest = { images: Record<string, ManifestEntry>; og: Record<string, string> };

const MANIFEST = manifest as Manifest;

/** What a client component needs to draw one image. */
export type ImageInfo = {
  key: string;
  /** Intrinsic size of the largest file (for the aspect ratio: no layout shift). */
  width: number;
  height: number;
  /** A tiny blurred version as a data URL: the placeholder, and the cliffhanger teaser. */
  blur: string;
  /** The smallest file, for browsers that ignore srcset. */
  src: string;
  srcSet: string;
};

/** The image for a key, or null when it has not been made. */
export function imageInfo(key: string | undefined): ImageInfo | null {
  if (!key) return null;
  const entry = MANIFEST.images[key];
  if (!entry) return null;
  const widths = [...entry.widths].sort((a, b) => a - b);
  return {
    key,
    width: entry.w,
    height: entry.h,
    blur: entry.blur,
    src: `/img/${key}-${widths[0]}.webp`,
    srcSet: widths.map((w) => `/img/${key}-${w}.webp ${w}w`).join(", "),
  };
}

/** The images among `keys` that exist, keyed by image key. */
export function imageMap(keys: (string | undefined)[]): Record<string, ImageInfo> {
  const out: Record<string, ImageInfo> = {};
  for (const key of keys) {
    const info = imageInfo(key);
    if (info) out[info.key] = info;
  }
  return out;
}

/**
 * Every image one chat page can show: the scene, the photos and scene
 * pictures on its lines, the cliffhanger teaser, and the pictures of the words
 * the learner can tap (from this page and earlier ones).
 */
export function pageImages(page: Page, glossary: Glossary): Record<string, ImageInfo> {
  const keys: (string | undefined)[] = [page.scene?.src];
  for (const node of page.nodes) {
    if ((node.type === "message" || node.type === "narration") && node.image) keys.push(node.image.src);
    if (node.type === "cliffhanger") keys.push(node.image);
  }
  for (const entry of Object.values(glossary)) keys.push(entry.image);
  return imageMap(keys);
}

/** Story covers, keyed by story id. */
export function coverImages(stories: Pick<StoryMeta, "id" | "cover">[]): Record<string, ImageInfo> {
  const out: Record<string, ImageInfo> = {};
  for (const story of stories) {
    const info = imageInfo(story.cover);
    if (info) out[story.id] = info;
  }
  return out;
}

/** The story's 1200×630 share card, or null when it has not been made. */
export function ogImage(storyId: string): { url: string; width: number; height: number; alt: string } | null {
  const url = MANIFEST.og[storyId];
  return url ? { url, width: 1200, height: 630, alt: "" } : null;
}
