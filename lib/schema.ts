// Zod schemas for story content (see docs/PRODUCT.md section 6).
// Story JSON is validated with these at load time.

import { z } from "zod";

export const LEVELS = ["A2", "B1"] as const;
export const NODE_TYPES = [
  "message",
  "narration",
  "choice",
  "shadow",
  "free-reply",
  "cliffhanger",
] as const;

const Level = z.enum(LEVELS);
const NodeId = z.string().regex(/^[a-z][a-z0-9-]*$/, "node id: lowercase, digits, dashes");
const CharacterId = z.string().regex(/^[a-z][a-zA-Z0-9]*$/, "character id: camelCase");
const StoryId = z.string().regex(/^[a-z][a-z0-9-]*$/, "story id: kebab-case");

// ---------- Vocabulary markup ----------

/** Matches `[[word]]` and `[[shown form|key]]`. */
export const VOCAB_MARK = /\[\[([^\[\]|]+)(?:\|([^\[\]|]+))?\]\]/g;

export type VocabMark = { shown: string; key: string };

/** All vocab marks in a text, in order. A bare `[[Word]]` uses the lowercased word as its key. */
export function vocabMarks(text: string): VocabMark[] {
  return [...text.matchAll(VOCAB_MARK)].map((m) => ({
    shown: m[1],
    key: (m[2] ?? m[1]).trim().toLowerCase(),
  }));
}

/** The text with vocab marks replaced by their shown form. */
export function plainText(text: string): string {
  return text.replace(VOCAB_MARK, (_m, shown: string) => shown);
}

/** Story text: English, may contain well-formed vocab marks. */
const StoryText = z
  .string()
  .min(1)
  .refine((s) => !/\[\[|\]\]/.test(s.replace(VOCAB_MARK, "")), "malformed [[vocab]] mark");

/** Vietnamese text: never contains vocab marks. */
const ViText = z
  .string()
  .min(1)
  .refine((s) => !s.includes("[["), "Vietnamese text must not contain [[vocab]] marks");

// ---------- Images (docs/TASK-IMAGES.md) ----------
// Images are optional extras on things that already exist: they never add a
// node, a step or a screen. A key is "<story-id>/<name>"; the files and sizes
// come from lib/image-manifest.json (made by scripts/build-images.mjs).

export const ImageKey = z
  .string()
  .regex(/^[a-z][a-z0-9-]*\/[a-z0-9][a-z0-9-]*$/, 'image key must look like "story-id/name"');

/** An image with its English description (A2, at most 15 words), read by screen readers. */
export const ImageRefSchema = z.object({
  src: ImageKey,
  alt: z
    .string()
    .min(1)
    .refine((s) => s.trim().split(/\s+/).length <= 15, "alt: max 15 words"),
});

export type ImageRef = z.infer<typeof ImageRefSchema>;

/** content/credits.json: where every image comes from, keyed by image key. */
export const CreditsSchema = z.record(
  ImageKey,
  z.object({
    /** Who made it: an artist's name, or "The Last Page" for our own drawings. */
    artist: z.string().min(1),
    /** The original work it comes from, e.g. a book and its plate. */
    title: z.string().min(1),
    year: z.string().optional(),
    /** A URL to the scan, or "original" for our own drawings. */
    source: z.string().min(1),
    licence: z.string().min(1),
  }),
);

export type Credits = z.infer<typeof CreditsSchema>;

/** The quiet CSS ambience behind a page's chat. */
export const PAGE_MOODS = ["rain", "fog", "candle", "moon", "water", "incense", "lamp"] as const;
export type PageMood = (typeof PAGE_MOODS)[number];

export const VocabEntrySchema = z.object({
  /** Simple English definition, max 10 words. */
  en: z
    .string()
    .min(1)
    .refine((s) => s.trim().split(/\s+/).length <= 10, "definition: max 10 words"),
  vi: ViText,
  /** American IPA between slashes, e.g. "/wɪʃ/". */
  ipa: z.string().regex(/^\/[^/\s][^/]*\/$/, 'IPA must look like "/wɪʃ/"'),
  /** True when a human should verify the IPA. */
  ipaCheck: z.boolean().optional(),
  /** A small picture of the word (concrete words only), on the word card and in the popover. */
  image: ImageKey.optional(),
});

export const CharacterSchema = z.object({
  name: z.string().min(1),
  /** Optional avatar emoji. */
  emoji: z.string().optional(),
});

// ---------- Nodes ----------
// Nodes play in array order. `next` jumps to another node id instead
// (used to skip the other branch and rejoin the main plot).

const Base = { id: NodeId };

export const MessageNodeSchema = z.object({
  ...Base,
  type: z.literal("message"),
  from: CharacterId,
  text: StoryText,
  vi: ViText.optional(),
  /** Shown as a voice note (e.g. Herbert records Morris talking). */
  voice: z.boolean().optional(),
  /** A photo the character sends with this message, shown in the bubble above the text. */
  image: ImageRefSchema.optional(),
  next: NodeId.optional(),
  /** A short Vietnamese note on a sentence pattern or idiom in this line (not a translation). */
  noteVi: ViText.optional(),
});

export const NarrationNodeSchema = z.object({
  ...Base,
  type: z.literal("narration"),
  text: StoryText,
  vi: ViText.optional(),
  /** A scene picture shown just above the line. */
  image: ImageRefSchema.optional(),
  next: NodeId.optional(),
  /** A short Vietnamese note on a sentence pattern or idiom in this line (not a translation). */
  noteVi: ViText.optional(),
});

export const ChoiceOptionSchema = z.object({
  /** What the learner sends (English). */
  text: StoryText,
  vi: ViText.optional(),
  next: NodeId,
});

export const ChoiceNodeSchema = z.object({
  ...Base,
  type: z.literal("choice"),
  /** Vietnamese question shown above the options. */
  prompt: ViText,
  /** Vietnamese hint (first hint tier). */
  hint: ViText,
  options: z.array(ChoiceOptionSchema).min(2).max(3),
});

export const ShadowNodeSchema = z.object({
  ...Base,
  type: z.literal("shadow"),
  from: CharacterId,
  /** The line the learner repeats aloud. Shown in the chat as this character's message. */
  text: StoryText,
  vi: ViText,
  voice: z.boolean().optional(),
  next: NodeId.optional(),
  /** A short Vietnamese note on a sentence pattern or idiom in this line (not a translation). */
  noteVi: ViText.optional(),
});

export const FreeReplyNodeSchema = z.object({
  ...Base,
  type: z.literal("free-reply"),
  prompt: ViText,
  hint: ViText,
  /** A model answer shown on the last hint tier. */
  sample: StoryText,
  level: Level.optional(),
  next: NodeId.optional(),
});

export const CliffhangerNodeSchema = z.object({
  ...Base,
  type: z.literal("cliffhanger"),
  /** A character who says it. Without `from` it is shown like a narration line. */
  from: CharacterId.optional(),
  text: StoryText,
  vi: ViText.optional(),
  voice: z.boolean().optional(),
  /** A short Vietnamese note on a sentence pattern or idiom in this line (not a translation). */
  noteVi: ViText.optional(),
  /**
   * A picture shown blurred on the end-of-page screen. When the next page's
   * `scene` is the same image, it opens sharp there: the reveal.
   */
  image: ImageKey.optional(),
});

export const NodeSchema = z.discriminatedUnion("type", [
  MessageNodeSchema,
  NarrationNodeSchema,
  ChoiceNodeSchema,
  ShadowNodeSchema,
  FreeReplyNodeSchema,
  CliffhangerNodeSchema,
]);

export type StoryNode = z.infer<typeof NodeSchema>;

/** Ids a node can go to next. Empty for the cliffhanger. */
export function successors(nodes: StoryNode[], index: number): string[] {
  const node = nodes[index];
  if (node.type === "cliffhanger") return [];
  if (node.type === "choice") return node.options.map((o) => o.next);
  if (node.next) return [node.next];
  const following = nodes[index + 1];
  return following ? [following.id] : [];
}

/** Every English text in a node (message text, choice options, samples…). */
export function englishTexts(node: StoryNode): string[] {
  switch (node.type) {
    case "choice":
      return node.options.map((o) => o.text);
    case "free-reply":
      return [node.sample];
    default:
      return [node.text];
  }
}

// ---------- Page ----------

export const PageSchema = z
  .object({
    storyId: StoryId,
    page: z.number().int().min(1),
    title: z.string().min(1),
    titleVi: ViText,
    level: Level,
    /** Name shown in the chat header (a person or a group). */
    chatTitle: z.string().min(1),
    characters: z.record(CharacterId, CharacterSchema),
    /** Words first introduced on this page, keyed by base form (lowercase). */
    vocab: z.record(z.string().regex(/^[a-z][a-z' -]*$/), VocabEntrySchema),
    /** A wide picture at the top of the chat, above the first line. */
    scene: ImageRefSchema.optional(),
    /** A quiet CSS ambience layer behind the chat. */
    mood: z.enum(PAGE_MOODS).optional(),
    /** Play starts at nodes[0]. */
    nodes: z.array(NodeSchema).min(2),
  })
  .superRefine((page, ctx) => {
    const issue = (message: string, path: (string | number)[] = ["nodes"]) =>
      ctx.addIssue({ code: "custom", message, path });
    const { nodes } = page;

    // Unique ids
    const index = new Map<string, number>();
    nodes.forEach((n, i) => {
      if (index.has(n.id)) issue(`duplicate node id "${n.id}"`, ["nodes", i, "id"]);
      index.set(n.id, i);
    });

    // Speakers exist
    nodes.forEach((n, i) => {
      if ("from" in n && n.from && !(n.from in page.characters)) {
        issue(`unknown character "${n.from}"`, ["nodes", i, "from"]);
      }
    });

    // Exactly one cliffhanger, and it is the last node
    const cliffs = nodes.filter((n) => n.type === "cliffhanger").length;
    if (cliffs !== 1) issue(`a page needs exactly 1 cliffhanger (found ${cliffs})`);
    if (nodes[nodes.length - 1]?.type !== "cliffhanger") issue("the last node must be the cliffhanger");

    // Links point to real nodes
    nodes.forEach((n, i) => {
      for (const target of successors(nodes, i)) {
        if (!index.has(target)) issue(`"${n.id}" goes to unknown node "${target}"`, ["nodes", i]);
      }
    });

    // Every node is reachable and there are no loops
    const seen = new Set<number>();
    const onStack = new Set<number>();
    const visit = (i: number) => {
      if (onStack.has(i)) return issue(`loop through node "${nodes[i].id}"`);
      if (seen.has(i)) return;
      seen.add(i);
      onStack.add(i);
      for (const target of successors(nodes, i)) {
        const j = index.get(target);
        if (j !== undefined) visit(j);
      }
      onStack.delete(i);
    };
    visit(0);
    nodes.forEach((n, i) => {
      if (!seen.has(i)) issue(`node "${n.id}" can never be reached`, ["nodes", i]);
    });

    // Images in the chat: at most 2 a page, never on two nodes in a row
    const pictured = nodes.flatMap((n, i) => ((n.type === "message" || n.type === "narration") && n.image ? [i] : []));
    if (pictured.length > 2) issue(`a page has at most 2 chat images (found ${pictured.length})`);
    pictured.forEach((i, k) => {
      if (k > 0 && pictured[k - 1] === i - 1) issue(`"${nodes[i].id}": no images on two nodes in a row`, ["nodes", i]);
    });
  });

export type Page = z.infer<typeof PageSchema>;

// ---------- The Last Page ----------

export const MOODS = ["happy", "sad", "twist"] as const;

export const LastPageSchema = z.object({
  storyId: StoryId,
  /** The writing question, in Vietnamese. */
  promptVi: ViText,
  /** Sentence pattern to reuse, e.g. "If I had the last wish, I would wish…". */
  pattern: z.string().min(1),
  moods: z
    .array(z.object({ id: z.enum(MOODS), hintVi: ViText }))
    .length(3)
    .refine((m) => new Set(m.map((x) => x.id)).size === 3, "moods must be happy, sad and twist"),
  starters: z.array(z.string().min(1)).length(6),
  /** The story's 10 vocab words first, then up to 5 extras. */
  wordBank: z.array(z.object({ word: z.string().min(1), vi: ViText })).min(10).max(15),
  modelEndings: z
    .array(z.object({ level: Level, text: z.string().min(1) }))
    .length(2)
    .refine((e) => e[0].level === "A2" && e[1].level === "B1", "model endings: one A2, then one B1"),
  /** The original ending, for writers only. Never shown to learners. */
  authorNote: z.string().min(1),
});

export type LastPage = z.infer<typeof LastPageSchema>;

// ---------- Dictionary (content/dictionary.json) ----------
// Every word a learner can tap, beyond the story key words. Keys are base forms
// or short phrases in lowercase ("bury", "take care of"). Regular forms (-s, -ed,
// -ing, -er) are derived in lib/dictionary.ts; `forms` lists the irregular ones.

export const DictionaryEntrySchema = z.object({
  vi: ViText,
  en: z.string().min(1).optional(),
  ipa: z.string().regex(/^\/[^/\s][^/]*\/$/).optional(),
  forms: z.array(z.string().regex(/^[a-z][a-z' -]*$/)).optional(),
});

export const DictionarySchema = z.record(z.string().regex(/^[a-z][a-z' -]*$/), DictionaryEntrySchema);

export type DictionaryEntry = z.infer<typeof DictionaryEntrySchema>;
export type Dictionary = z.infer<typeof DictionarySchema>;

// ---------- Stories manifest (content/stories.json) ----------

export const StoryMetaSchema = z.object({
  id: StoryId,
  title: z.string().min(1),
  titleVi: ViText,
  /** Stories come in themed pairs (one Western, one Vietnamese). */
  pair: z.number().int().min(1).max(5),
  themeVi: ViText,
  origin: z.enum(["vn", "west"]),
  /** Author and year, e.g. "W. W. Jacobs, 1902". */
  source: z.string().min(1),
  fearLevel: z.number().int().min(1).max(3),
  level: Level,
  pages: z.number().int().min(1),
  order: z.number().int().min(1),
  /** The story's cover picture (3:4), on the shelf, the intro and shared endings. */
  cover: ImageKey.optional(),
  /** Shown before page 1, in Vietnamese, without spoiling the ending. */
  intro: z.object({
    /** Where and when, in one line. */
    settingVi: ViText,
    /** The set-up of the story, 2–4 sentences. */
    summaryVi: ViText,
    /** Who the learner is in the story. */
    roleVi: ViText,
    /** How the learner experiences it: whose messages they read, and what they cannot see. */
    viewVi: ViText,
  }),
});

export const StoriesManifestSchema = z
  .array(StoryMetaSchema)
  .refine((s) => new Set(s.map((x) => x.id)).size === s.length, "story ids must be unique")
  .refine((s) => new Set(s.map((x) => x.order)).size === s.length, "story order must be unique");

export type StoryMeta = z.infer<typeof StoryMetaSchema>;
