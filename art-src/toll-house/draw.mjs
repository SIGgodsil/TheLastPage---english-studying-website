// The Toll-House: our own drawings (the cover is Will Owen's 1909 plate).
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;

/** Playing cards scattered on the table. */
const cards = (x, y, n, seed) => {
  const r = k.rng(seed);
  let out = "";
  for (let i = 0; i < n; i++) {
    const cx = x + (r() - 0.5) * 360;
    const cy = y + (r() - 0.5) * 120;
    const rot = (r() - 0.5) * 70;
    out += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${rot.toFixed(1)})"><rect x="-45" y="-65" width="90" height="130" rx="8" fill="${g(0.92)}" stroke="${g(0.2)}" stroke-width="3"/><path d="M-20 -30l10 -14l10 14l-10 14Z" fill="${g(0.25)}"/></g>`;
  }
  return out;
};

/** A plain wooden chair seen from the front. */
const chair = (x, y, h, t = 0.08) =>
  `<g fill="${g(t)}"><rect x="${x - h * 0.22}" y="${y - h}" width="${h * 0.06}" height="${h}"/><rect x="${x + h * 0.16}" y="${y - h}" width="${h * 0.06}" height="${h}"/><rect x="${x - h * 0.22}" y="${y - h}" width="${h * 0.44}" height="${h * 0.08}"/><rect x="${x - h * 0.22}" y="${y - h * 0.72}" width="${h * 0.44}" height="${h * 0.05}"/><rect x="${x - h * 0.26}" y="${y - h * 0.48}" width="${h * 0.52}" height="${h * 0.07}"/><rect x="${x - h * 0.22}" y="${y - h * 0.45}" width="${h * 0.05}" height="${h * 0.45}"/><rect x="${x + h * 0.17}" y="${y - h * 0.45}" width="${h * 0.05}" height="${h * 0.45}"/></g>`;

/** A match held up, with its small flame. */
const match = (x, y, len, rot) =>
  `${k.light(x, y - len, len * 0.9, len * 0.9, 0.55)}<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-6" y="${-len}" width="12" height="${len}" fill="${g(0.75)}"/><ellipse cx="0" cy="${-len}" rx="11" ry="16" fill="${g(0.1)}"/><path d="M0 ${-len - 70}Q22 ${-len - 20} 0 ${-len - 8}Q-22 ${-len - 20} 0 ${-len - 70}Z" fill="${g(1)}"/></g>`;

const drawings = {
  // p1 scene: the lonely old toll-house by the moor road at dusk
  "toll-house-road": svg(S, [
    k.sky(S, 0.55, 0.8),
    k.mist(300, 300, 400, 70, 0.4),
    k.ridge({ y: 470, amp: 40, t: 0.45, seed: 3 }),
    k.ground(S, 500, 0.35),
    `<path d="M-20 700Q500 600 1220 540V600Q600 650 -20 800Z" fill="${g(0.6)}"/>`,
    k.house(560, 300, 300, 240, { t: 0.06, lit: [] }),
    k.tree(1040, 560, 360, { t: 0.06, seed: 9, depth: 8, lean: -0.15 }),
    k.reeds(0, 1200, 800, 90, { t: 0.15, seed: 6, count: 60 }),
  ], { seed: 91 }),

  // p1 photo (n7): candles and playing cards on the table
  "candles-cards": svg(P, [
    k.fill(P, 0.1),
    k.table(P, 430, { t: 0.3, edge: 0.1 }),
    k.grain(P, 450, 900, { t: 0.22, seed: 3 }),
    k.candle(300, 640, 230),
    k.candle(880, 600, 260),
    cards(600, 700, 6, 4),
    k.coins(420, 820, 34, { n: 4 }),
  ], { seed: 92 }),

  // p1 cliffhanger / p2 scene: old stairs going up into the dark
  "stairs-dark": svg(S, [
    k.fill(S, 0.06),
    k.light(260, 680, 400, 260, 0.35),
    k.stairs(200, 800, 760, 720, 11, { t: 0.3 }),
    `<path d="M200 800L960 80" stroke="${g(0.08)}" stroke-width="14"/>`,
    ...Array.from({ length: 11 }, (_, i) => `<path d="M${200 + i * 69} ${800 - i * 65}v-110" stroke="${g(0.08)}" stroke-width="8"/>`),
    `<path d="M200 690L960 -30" stroke="${g(0.08)}" stroke-width="10"/>`,
    k.candle(160, 790, 110),
  ], { seed: 93 }),

  // p2 photo (n4): an empty room with a bed, the window black
  "empty-room": svg(P, [
    k.fill(P, 0.2),
    k.light(600, 400, 600, 400, 0.35),
    k.rect(0, 680, 1200, 220, 0.14),
    k.windowPane(760, 180, 260, 320, { t: 0.06 }),
    k.rect(140, 520, 460, 160, 0.1),
    k.rect(140, 440, 30, 240, 0.06),
    k.rect(570, 480, 30, 200, 0.06),
    k.rect(170, 500, 400, 40, 0.75),
    chair(850, 680, 220),
  ], { seed: 94 }),

  // p2 cliffhanger / p3 scene: the three friends sit in a circle by the candle
  "kitchen-circle": svg(S, [
    k.fill(S, 0.08),
    k.light(600, 520, 520, 300, 0.6),
    k.rect(0, 600, 1200, 200, 0.12),
    k.candle(600, 640, 130),
    k.sitter(330, 690, 280, { t: 0.03 }),
    k.sitter(870, 690, 280, { t: 0.03, lean: -0.04 }),
    k.sitter(600, 800, 330, { t: 0.02 }),
  ], { seed: 95 }),

  // p3 picture (j1): the kitchen door stands a little open on the dark hall
  "door-ajar": svg(P, [
    k.fill(P, 0.18),
    k.light(240, 600, 360, 300, 0.4),
    k.door(440, 120, 340, 760, { t: 0.26, open: 0.25, behind: 0.01, frame: 0.06 }),
    k.candle(220, 820, 110),
    k.rect(0, 870, 1200, 30, 0.1),
  ], { seed: 96 }),

  // p3 cliffhanger / p4 scene: a match is lit in the dark
  "match-candle": svg(S, [
    k.fill(S, 0.03),
    match(520, 700, 300, 14),
    k.candle(780, 720, 160, { lit: false, wax: 0.6 }),
  ], { seed: 97 }),

  // p4 picture (n5): far down the long hall, a man stands with his back to us
  "long-hall": svg(P, [
    k.fill(P, 0.06),
    `<path d="M0 0L520 340V600L0 900Z" fill="${g(0.16)}"/><path d="M1200 0L680 340V600L1200 900Z" fill="${g(0.14)}"/><path d="M0 900L520 600H680L1200 900Z" fill="${g(0.24)}"/>`,
    k.rect(520, 340, 160, 260, 0.1),
    k.light(600, 520, 140, 100, 0.25),
    k.person(600, 600, 150, { dress: "suit", t: 0.02 }),
    k.light(180, 700, 260, 260, 0.2),
  ], { seed: 98 }),
};

export default drawings;
