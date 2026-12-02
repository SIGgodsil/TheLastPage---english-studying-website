# Product — The Last Page

> Sections 1–5 and 7 are short stubs taken from `README.md`; expand them when the MVP is planned. Section 6 (content format) is complete and matches `lib/schema.ts`.

## 1. Summary

A free web app for Vietnamese learners of English at A2–B1. Classic public-domain stories are retold as chat messages. The learner is a friend of the main character, makes branching choices, shadows key lines and finally rewrites the ending on **The Last Page**.

## 2. Users

Vietnamese university students and young working adults, CEFR A2–B1, phone-first, about 5 minutes a session. See `CONTEXT.md` section 5.

## 3. Features

Chat-based stories · branching choices (never punished) · tap a word for its meaning · shadowing with in-browser speech recognition · The Last Page (write, get feedback, share by link) · progress in `localStorage`.

## 4. Learning flow

Learning-path map → Page 1 … Page 4 (each ends on a cliffhanger) → The Last Page.

## 5. Screens

To be written.

## 6. Content format

Story content is static JSON under `content/`, validated with zod (`lib/schema.ts`) when it loads. Authors can run extra checks with `node scripts/check-content.mjs content/<story-id>`.

```
content/
├── stories.json            # manifest for the learning-path map
├── dictionary.json         # every tappable word beyond the key words (all stories)
└── <story-id>/
    ├── page-1.json … page-4.json
    └── last-page.json
```

### 6.1 `stories.json`

An array, one entry per story:

| Field | Type | Notes |
|---|---|---|
| `id` | string | kebab-case, same as the folder name |
| `title`, `titleVi` | string | English and Vietnamese titles |
| `pair` | 1–5 | stories come in themed pairs (one Western, one Vietnamese) |
| `themeVi` | string | theme of the pair, e.g. "Người chết trở về" |
| `origin` | `"vn"` \| `"west"` | |
| `source` | string | author and year, e.g. "W. W. Jacobs, 1902" |
| `fearLevel` | 1–3 | |
| `level` | `"A2"` \| `"B1"` | |
| `pages` | number | number of chat pages (not counting the Last Page) |
| `intro` | object | Vietnamese, shown on the story's intro screen (`/story/<id>`) before page 1, with no spoilers: `settingVi` (where and when), `summaryVi` (the set-up, 2–4 sentences), `roleVi` (who the learner is), `viewVi` (whose messages the learner reads, and what they cannot see) |
| `order` | number | position on the map |
| `cover` | image key, optional | `"<story-id>/cover"`, a 3:4 picture shown on the shelf card, the intro screen and shared endings (see 6.6) |

### 6.2 Page files (`page-N.json`)

```jsonc
{
  "storyId": "monkeys-paw",
  "page": 1,
  "title": "A Visitor in the Rain",
  "titleVi": "Vị khách trong mưa",
  "level": "A2",
  "chatTitle": "Herbert",                       // chat header: a person or a group
  "scene": { "src": "monkeys-paw/house-rain", "alt": "A small house on a rainy night." }, // optional, see 6.6
  "mood": "rain",                               // optional quiet background: rain, fog, candle, moon, water, incense, lamp
  "characters": {                               // everyone who speaks on this page
    "herbert": { "name": "Herbert", "emoji": "😄" }
  },
  "vocab": {                                    // words FIRST introduced on this page
    "wish": { "en": "something you want very much to happen", "vi": "điều ước", "ipa": "/wɪʃ/" }
  },
  "nodes": [ /* see 6.3 */ ]
}
```

- Character ids are camelCase (`mrsWhite`). The learner is never a character: the learner's lines come from `choice` options.
- **Vocab entries:** `en` (simple definition, max 10 words), `vi` (natural Vietnamese), `ipa` (American IPA between slashes, Cambridge US style: `/e/` in *spell*, `ː` for long vowels, `/ɚ/` for unstressed *-er* as in *river* `/ˈrɪvɚ/`, `/ɝː/` for stressed *er* as in *burn* `/bɝːn/`). Add `"ipaCheck": true` when a human should verify the IPA.
- A word is defined only on the page where it first appears. Later pages still mark it; the app looks the definition up from earlier pages.
- A concrete vocab word may have `"image": "<story-id>/word-<word>"`: a small square picture on the key-words card and in the word popover.

### 6.3 Nodes

Nodes play **in array order**, starting at `nodes[0]`. A node with `next` jumps to that id instead; branches use this to skip the other branch and rejoin the main plot. Every page ends with exactly one `cliffhanger`, every node must be reachable, and there are no loops.

| Type | Fields | Shown as |
|---|---|---|
| `message` | `from`, `text`, `vi?`, `voice?`, `image?`, `next?` | a chat bubble from a character. `voice: true` shows it as a voice note with its transcript (e.g. Herbert records Morris). `image` shows a photo the character sends, at the top of the bubble |
| `narration` | `text`, `vi?`, `image?`, `next?` | a short scene line between messages, **centred, italic and muted**, with no bubble or avatar. Never uses emoji. Example: *Midnight. The candle goes out.* `image` shows a picture just above the line |
| `choice` | `prompt` (vi), `hint` (vi), `options[]` (`text`, `vi?`, `next`) | 2–3 reply buttons. The chosen option is sent as the learner's own message. Wrong choices are never punished: every option leads on and the branches rejoin within 1–3 nodes |
| `shadow` | `from`, `text`, `vi`, `voice?`, `next?` | the character's line as a bubble, plus a 🎙️ button to repeat it aloud. 4–9 words |
| `free-reply` | `prompt` (vi), `hint` (vi), `sample`, `level?`, `next?` | an optional (B1) typed reply, with `sample` as the last hint tier |
| `cliffhanger` | `from?`, `text`, `vi?`, `voice?`, `image?` | the page's last line. With `from` it is a bubble; without it, a narration-style line. Followed by the "next page" screen. `image` (a key, no alt) is shown there only as a blurred teaser; make it the next page's `scene` so it opens sharp there |

### 6.4 Text markup

- **Vocabulary:** mark every occurrence of a vocab word with `[[word]]`, or `[[shown form|key]]` when the shown form differs from the key (`[[knocked|knock]]`, `[[Wishes|wish]]`). A bare `[[Word]]` uses the lowercased word as its key. Vietnamese text never contains marks.
- **Any word:** every other word in a line can be tapped too. Its meaning comes from `content/dictionary.json`: keys are base forms or short phrases in lowercase (`"bury"`, `"take care of"`), each with `vi` (the meaning in the story first, other senses after `;`) and `forms` for irregular forms only (`"lose": ["lost"]`). Regular forms are derived in `lib/dictionary.ts`, and phrases match before single words. Story key words are copied in with their `en` and `ipa`. After adding or editing a story, run `node scripts/check-dictionary.mjs`: it lists every word that cannot be tapped (only very basic words and names may stay plain).
- **Pattern notes:** `noteVi` on a message, narration, shadow or cliffhanger line explains one sentence pattern or idiom in Vietnamese (not a translation of the line), shown behind a "Cấu trúc" button. Put English fragments between asterisks: `"*So do I!*: tôi cũng vậy…"`. Keep each note to one or two short sentences.
- **Translations:** `vi` on about 1 in 3 messages: key plot moments and every message (or choice option) that contains a word introduced on that page.

### 6.5 `last-page.json`

| Field | Notes |
|---|---|
| `storyId` | |
| `promptVi` | the writing question, in Vietnamese |
| `pattern` | sentence pattern to reuse, e.g. "If I had the last wish, I would wish…" |
| `moods` | exactly three: `{ "id": "happy" \| "sad" \| "twist", "hintVi": "…" }` |
| `starters` | 6 A2 sentence starters |
| `wordBank` | `{ "word", "vi" }`: the story's 10 vocab words, then up to 5 extras |
| `modelEndings` | two **new** endings: `{ "level": "A2", "text" }` (60–80 words), then `{ "level": "B1", "text" }` (100–130 words) |
| `authorNote` | the original ending, for writers only. **Never shown to learners** |

### 6.6 Images

Pictures never change the flow: they are optional fields on lines that already exist, with no new node type and no extra tap. Full plan: `docs/TASK-IMAGES.md`; style: `docs/DESIGN.md` ("Images").

- **Keys** look like `"<story-id>/<name>"`. An image with text has `{ "src": key, "alt": "…" }`, where `alt` is plain A2 English of at most 15 words.
- **Where:** a page `scene` at the top of the chat; at most 2 chat images a page (`message` or `narration`), never on two nodes in a row, never before the line that reveals what they show; a cliffhanger teaser; a vocab `image`; the story `cover`.
- **Making them:** sources live in `art-src/<story-id>/` (our own drawings as `draw.mjs` → `.svg`, old public-domain plates as raw scans, which are git-ignored). `art-src/<story-id>/images.json` has one recipe per picture (`file`, `role`, optional `crop`, `levels`, `gamma`, `quality`). Run `node art-src/_kit/draw.mjs [story-id]` then `npm run images [-- story-id]`: it writes `public/img/<story-id>/<name>-<width>.webp`, the share card `og.jpg` and `lib/image-manifest.json`.
- **Credits:** every key needs an entry in `content/credits.json` (`artist`, `title`, `year?`, `source`, `licence`); the script stops without one. They are listed on `/credits`.
- **Checks:** `check-content.mjs` fails on a key that is not built or has no credit, and on a page whose pictures weigh more than 250 KB.

### 6.7 Writing rules (summary)

Per page: 12–15 `message` + `narration` nodes in total, 1–2 `choice` nodes with 2 options each, 1 `shadow`, 1 `cliffhanger` at the end. Messages are 1–2 sentences of 6–10 words, mostly present and past simple. Horror is suggested, never graphic. Full style guide: `CONTEXT.md` section 6.

## 7. Roadmap

- [x] **MVP:** *The Monkey's Paw* with chat, branching and tap-to-understand (all 10 stories play; see `docs/TASK-MVP.md`)
- [x] Shadowing with pronunciation feedback via the Web Speech API (see `docs/TASK-SHADOWING.md`; voices pre-made with ElevenLabs)
- [x] **The Last Page** screen: write an ending, get feedback, share it by link (see `docs/TASK-LAST-PAGE.md`)
- [x] Daily streaks and daily missions (see `docs/TASK-STREAK.md`)
- [x] Story images: covers, scene pictures, photos sent in the chat, ambience, with no change to the app flow (see `docs/TASK-IMAGES.md`)
- [ ] In-app waiting messages from characters
- [x] Content: 10 A2 ghost stories converted to chat JSON, plus `content/stories.json`
- [ ] Community page to read and vote on endings
