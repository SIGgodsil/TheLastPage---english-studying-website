# Task: images in the stories

Roadmap item: "Story images" (`docs/PRODUCT.md` section 7).

## Why

Learners say the app feels flat: it is all text. Pictures make a story feel
real, give a reason to tap "next", and help vocabulary stick (a word seen with
a picture is remembered better than a word read alone). The pictures must still
respect the hard constraints: zero cost, client-side, mobile-first, calm and
literary, horror that is suggested but never graphic.

## Hard rule: the app flow does not change

Images are a visual layer on top of the app as it is today. Nothing in this
roadmap may change how the app flows:

- **Same screens, in the same order:** home → story intro → "Từ cần biết"
  (pages 1–2) → chat → end of page → next page → The Last Page. No new screen,
  stage, step or modal is put in the learner's path.
- **Same nodes, same taps:** images are attached to nodes that already exist
  (a message, a narration line, the cliffhanger). No node is added, removed or
  moved, so every page needs exactly as many taps as before, and branches,
  `next` jumps and choices stay as they are.
- **Same engine and saved progress:** `lib/engine.ts`, the play state and the
  progress keys in `localStorage` do not change. A learner halfway through a
  page resumes at the same line after the update.
- **Never a gate:** no image ever has to be opened, tapped or loaded before
  the learner can move on. Opening an image full screen is an optional side
  look that closes back to the same place.
- **Images off = today's app:** with images missing, failed or switched off,
  the app looks and works exactly as it does now.

Every phase is checked against this rule before it is called done.

## Principles

1. **Images live inside the story.** The first choice is a picture a character
   *sends* with a message they already send ("Look what Morris brought 👀").
   A picture used only as decoration comes second.
2. **One visual language: ink on paper.** Every image, whatever its source, is
   turned into a duotone of ink `#2B2420` on paper `#F7F3EA` by the build
   script. A Doré engraving, a 1909 Vietnamese woodblock print and a picture we
   generate ourselves then look as if they were printed in the same magazine.
3. **Suggest, never show.** Show objects, places, hands, shadows and doors.
   Never show a corpse, a wound, or a ghost's face. In *The Monkey's Paw* the
   learner never sees what is outside the door.
4. **Every image teaches.** Each one shows at least one key word from its page,
   and the line it is attached to marks that word with `[[ ]]`.
5. **The 60-second rule holds.** Images never delay the first screen or the
   start of a story (CLAUDE.md UX rule 5).
6. **Light on data.** Learners are on 4G with limited data plans: each file is
   small, images load lazily, and there is a data-saving mode.

## Decisions (defaults, change before phase 1 if needed)

| # | Question | Default |
|---|---|---|
| D1 | Where images come from | Public domain first; images we generate offline only where no public-domain picture fits (most Vietnamese scenes) |
| D2 | Colour treatment | Pure ink-on-paper duotone. Wine red is never used inside images: it stays for actions (DESIGN.md: one accent moment per view) |
| D3 | Faces of main characters | Avoided: back views, silhouettes, hands. The learner imagines the faces, and the emoji avatars never clash with a drawn face |
| D4 | Image processing tool | `sharp` as a **devDependency**, used only by an offline script (Next.js already pulls it in as an optional dependency, so check `node_modules` first; ask before adding it to `package.json`) |
| D5 | Raw source files | Kept in `art-src/<story-id>/`, outside `public/`. Our own drawings are small text (`draw.mjs`, the `.svg` it writes, `images.json`), so they are committed and can be rebuilt; raw raster scans (`*.jpg`, `*.png`, `*.gif`, …) are git-ignored and re-downloadable from the URLs in `credits.json`. Only processed files go to `public/img/` |
| D6 | `next/image` optimisation | Not used: the Vercel Hobby plan has a monthly quota of image transformations. The build script makes the sizes we need, and pages use plain `<img srcset>` |

## Budget

| Per | Images | Size |
|---|---|---|
| Story | 1 cover + 1 OG card + 4 page scenes + 4–8 chat photos ≈ **12–14** | about 0.7 MB in total |
| Page (what one session downloads) | 1 scene + at most 2 chat photos + 1 cliffhanger | **≤ 250 KB** |
| One file | WebP, 360 px and 720 px wide, quality ≈ 70 | 20–35 KB (360) / 45–70 KB (720) |
| All 10 stories | about 130 images | about 8–10 MB in `public/img/` (fine for Vercel) |

Per page, at most **2 chat photos**, and never on two nodes in a row.

## Where images come from

### Tier A: public-domain illustrations

Check every picture before use: the artist died more than 70 years ago (this
covers Vietnam's life + 50 rule too), and the scan's page says public domain
(Wikimedia Commons, Internet Archive, Library of Congress, British Library
Flickr, Gallica). Record the source URL in `credits.json`.

| Story | Candidates (check each one) |
|---|---|
| The Monkey's Paw | Maurice Greiffenhagen, *Harper's Monthly*, 1902 (check that the story was illustrated) |
| The Legend of Sleepy Hollow | F. O. C. Darley (1849), Arthur Rackham (1928) |
| Bluebeard | Gustave Doré (1862), Walter Crane (1875), Harry Clarke (1922): pick the calm plates |
| The Toll-House | Will Owen's drawings for W. W. Jacobs (check which books) |
| The Upper Berth | 19th-century engravings of steamships and cabins |
| Vietnamese stories | Henri Oger, *Technique du peuple annamite* (1908–09): houses, lamps, boats, clothes; Đông Hồ folk prints; pre-1930 photographs of northern Vietnam |

### Tier B: our own images, generated offline

For scenes with no public-domain picture, mostly the five Vietnamese stories:

- An open model run on our own machine (or a free notebook such as Kaggle):
  no paid API, no cost. Check that the model's licence allows its outputs to
  be published.
- One shared style prompt ("ink wash illustration, sepia, quiet, 19th-century
  book plate…"). Never imitate a living artist.
- Reject any output with broken hands, fake text or wrong cultural details
  (clothes, roofs, temples). The cultural check is done by a Vietnamese
  reviewer (the author).

### Tier C: drawn in code

Rain, fog, candlelight, moonlight, water ripples and the shadow on the wall in
*Nam Xương*, as CSS layers and small inline SVGs behind the chat. They weigh
almost nothing, so they can go on **every** page of **every** story from the
start.

## Image pipeline

```
art-src/<story-id>/<name>.jpg|png        raw files (git-ignored)
        │  scripts/build-images.mjs  (npm run images)
        ▼
public/img/<story-id>/<name>-360.webp
public/img/<story-id>/<name>-720.webp
public/img/<story-id>/og.jpg              1200×630 share card
lib/image-manifest.json                   { "<story>/<name>": { w, h, blur } }
content/credits.json                      { "<story>/<name>": { artist, title, year, source, licence } }
```

Steps for each file, driven by `art-src/<story-id>/images.json` (crop, focus
point, aspect ratio):

1. Crop to its role: cover 3:4, scene 3:2, chat photo 4:3 or 1:1.
2. Greyscale, then levels (lift the blacks so the image stays soft).
3. Duotone map: black → ink `#2B2420`, white → paper `#F7F3EA`.
4. Resize to 360 and 720 px wide and save as WebP.
5. Make a 16 px wide blur placeholder, stored as base64 in the manifest. It
   fills the box while the image loads, and is also the blurred cliffhanger
   picture.
6. Covers only: an `og.jpg` share card (cover + title on paper).
7. Fail if a source file has no entry in `credits.json`.

The script runs offline, like `npm run audio`. Its outputs are committed, so
`npm run build` does not depend on it.

## Data model (`lib/schema.ts`, `docs/PRODUCT.md` section 6)

All new fields are **optional** and sit on things that already exist. There
is no new node type. An `ImageKey` is `"<story-id>/<name>"`.
`scripts/check-content.mjs` checks that every key exists in
`lib/image-manifest.json`; in the app, a key missing from the manifest is
skipped quietly, as `lib/audio.ts` does for audio.

| Where | New field | Shown as |
|---|---|---|
| `stories.json` entry | `cover?: ImageKey` | the picture on the story's existing shelf card and intro screen; the share card |
| Page file | `scene?: ImageKey` | a wide picture at the top of the chat, above the first line (not a separate screen) |
| Page file | `mood?: "rain" \| "fog" \| "candle" \| "moon" \| "water" \| "incense" \| "lamp"` | a quiet CSS ambience layer behind the chat (tier C) |
| `message` node | `image?: { src: ImageKey, alt: string }` | a photo inside that character's bubble, above the message text. The text acts as the caption |
| `narration` node | `image?: { src: ImageKey, alt: string }` | a scene picture just above the narration line |
| `cliffhanger` node | `image?: ImageKey` | the picture shown **blurred** on the existing end-of-page screen. When the next page's `scene` is the same key, it opens sharp: the reveal |
| Vocab entry | `image?: ImageKey` | a small picture on the existing "Từ cần biết" word card and in the word popover |

Rules:

- `alt`: simple English (A2), at most 15 words. It describes what is in the
  picture, and screen readers read it.
- Images only on `message`, `narration` and `cliffhanger` nodes, never on
  `choice`, `shadow` or `free-reply` nodes, so those interactions look and
  work exactly as now.
- A line with an image marks at least one key word with `[[ ]]`.
- The typing indicator before a message with a photo can say "Herbert đang
  gửi ảnh…": same indicator, same timing, different words.

## Components

| Component | Job |
|---|---|
| `StoryImage` | The base: `<img srcset sizes>` with `width`/`height` (no layout shift), `loading="lazy"`, `decoding="async"`, the blur placeholder as background, `rounded-2xl` with a hairline border. If loading fails it hides itself and the line shows as it does today |
| Photo in `ChatBubble` | A character's photo inside their existing bubble, above the text |
| Picture in `NarrationLine` | A scene picture above the existing narration line |
| `SceneImage` | The page's `scene` at the top of the chat |
| `ImageViewer` | Optional: tap a picture to see it full screen in the existing `BottomSheet`. Closes with a swipe down, the back button or Esc, back to the same line. Never needed to move on |
| `Ambience` | The CSS layer for `mood`. `aria-hidden`; still images only under `prefers-reduced-motion` |
| Teaser in `PageEnd` | The blurred cliffhanger picture on the existing end-of-page screen, and the blur-to-sharp reveal of the next page's `scene` (instant under reduced motion) |
| Credits | Image credits from `credits.json`, listed next to the ElevenLabs audio credit that is already in the app, reached by a quiet footer link, outside the learning flow |

Data saving ("Tiết kiệm dữ liệu"): a switch with two values, *Tự tải ảnh*
(default) and *Chạm để tải ảnh*, shown next to the credits link. It is stored
in `localStorage` under `tlp:settings`, inside try/catch. When the browser
reports `saveData`, the default is *Chạm để tải ảnh*. In that mode each image
shows its blur placeholder and a small "Xem ảnh" button; the learner can skip
it and carry on.

Preloading: when a line with an image is two steps away, start loading it, so
the photo is ready when the learner taps.

## Plan

### Phase 0: art direction (before any code)

- [ ] Make three test images (one PD engraving, one Oger print, one generated
      picture) and run them through three treatments: pure duotone, duotone
      with paper grain, soft sepia. View them on a real phone at 360 px, in
      daylight and at night. Choose one (D2).
- [x] Write a one-page style guide in `docs/DESIGN.md` ("Images"): treatment,
      crops, what may and may not be shown, the generation prompt, the
      size budget.
- [x] Settle D1–D6.

### Phase 1: pipeline and data model

- [x] `scripts/build-images.mjs` + `npm run images` + `art-src/` in `.gitignore`.
- [x] `lib/image-manifest.json`, `content/credits.json`, `lib/images.ts`
      (`imageSrc(key)`, `imageMeta(key)`, null when missing).
- [x] Schema: the optional fields above. Update `docs/PRODUCT.md` section 6.
- [x] `check-content.mjs`: keys exist, `alt` present, images only on allowed
      node types, at most 2 chat photos a page, never on two nodes in a row.
- [x] Flow check: `lib/engine.ts` is untouched; a page with images has the
      same nodes and taps as before; a saved position from before the update
      resumes at the same line.
- [x] `StoryImage`, the photo in `ChatBubble`, the picture in `NarrationLine`,
      `SceneImage`, `ImageViewer`, with two test images.

### Phase 2: pilot story, *The Monkey's Paw*

Shot list (from the page text). Each picture is attached to a line that is
already there:

| Page | Scene (top) | Chat photos | Cliffhanger (blurred) |
|---|---|---|---|
| 1 *A Visitor in the Rain* | a house on a rainy night, one lit window (*knock*) | on a Herbert message: the dried [[paw]] on the table | the paw in the fire (n9) |
| 2 *The First Wish* | an armchair by the fire at midnight (n7) | on a Herbert message: the factory [[machine]] on a bright morning | a man in a dark suit at the gate, seen from behind |
| 3 *Two Hundred Pounds* | the gate and the man in the dark suit (the reveal) | a letter on the table; a misty road two miles away (never the grave) | hands holding up the [[paw]] by candlelight |
| 4 *Knock, Knock* | the hands and the paw (the reveal) | on narration n3: the [[candle]] going out; the front door from inside, with its [[lock]] | none: the story ends on text |

- [x] Find or make the pictures, process them, write the `alt` text.
- [x] `mood` for each page (rain, candle, candle, candle) and the `Ambience` layer.
- [x] Cover and OG card; the story's shelf card shows the cover.
- [x] The cliffhanger blur and reveal.
- [ ] Test with 3–5 real learners on their own phones. Ask (in Vietnamese):
      Did the pictures make you want to read on? Did any picture feel too scary?
      Did any picture spoil the story? Did the page load slowly?
- [ ] Adjust the style guide from what they say before going further.

### Phase 3: covers and ambience for every story

The cheapest change that the most learners see.

- [x] A cover for each of the 10 stories on their existing shelf cards.
- [x] `mood` for all 40 pages (tier C, nearly free).
- [x] An OG share card for every story; `generateMetadata` uses it on the
      intro page, the Last Page and shared endings.

### Phase 4: chat images for the other nine stories

Two stories at a time, in map order (each themed pair: one Western, one
Vietnamese), so each round tests both sources (tier A and tier B):

- [x] Pair 1: *The Girl from Nam Xương* (the shadow on the wall by the lamp is
      the story's key image: tier C plus one scene)
- [x] Pair 2: *The Upper Berth*, *The Water Ghost*
- [x] Pair 3: *The Legend of Sleepy Hollow*, *The Kapok Tree*
- [x] Pair 4: *Bluebeard*, *The Legend of the Mosquito*
- [x] Pair 5: *The Toll-House*, *The Temple Judge*

For each story: shot list from the page text → sources → process → `alt`
text → `check-content` → read the whole story through at 360 px.

### Phase 5: images for learning

- [x] Picture word cards: vocab `image` on the existing "Từ cần biết" card and
      in the word popover (only concrete words: *paw*, *candle*, *lock*, not
      *careful*).
- [x] The shared ending page shows the story cover above the learner's ending.

## Definition of done (every phase)

- Lint and build pass.
- **The flow is unchanged** (see the hard rule): same screens in the same
  order, same number of taps per page, choices and shadowing as before, saved
  progress resumes, and with images switched off the app is the same as today.
- Checked at 360 px in Chrome and Safari, with *Chạm để tải ảnh* on and off,
  and with reduced motion.
- No layout shift when an image loads.
- A page's images stay within 250 KB.
- The first screen of the home page and of a story appears no later than
  before (UX rule 5).
- Every image appears in `credits.json` and in the credits list.

## Risks

| Risk | Mitigation |
|---|---|
| An image change creeps into the flow (a new step, a gate) | The hard rule; images only as optional fields on existing nodes; the flow check in every phase's definition of done |
| A picture turns out not to be public domain | Check every picture against the rules above; record the source URL; when unsure, use a tier B or C picture instead |
| Pictures from different sources clash | The same duotone treatment for every image; the style guide; reject what does not fit |
| Generated pictures with wrong hands, fake text or wrong Vietnamese details | Avoid faces and hands in prompts; the author checks the cultural details |
| Too scary for some learners | Principle 3; `fearLevel` 3 stories keep their darkest moments as text only |
| A picture spoils a twist | The shot list is made from the page text, and nothing is shown before the line that reveals it |
| Making 130 images takes too long | Phase 3 (covers + ambience) already changes the feel of every story; phase 4 can stop at any pair |
| Data use | The budget above, lazy loading, data-saving mode |

## Out of scope

- Any change to the app's flow: new screens, stages, nodes or steps.
- A picture prompt on The Last Page.
- Collectibles, galleries or tappable spots inside pictures.
- Images generated in the app at run time, or any paid image API.
- Learners uploading their own pictures (there is no server to store them).
- Animated illustrations or video.
