// The Monkey's Paw: our own drawings (the wish scene is Greiffenhagen's 1902 plate).
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;
const C = SIZE.cover;

const drawings = {
  // Cover: the paw on the table by a candle, rain on the window behind
  cover: svg(C, [
    k.fill(C, 0.2),
    k.rect(170, 130, 560, 520, 0.42),
    k.rain([560, 520], { count: 90, t: 0.85, opacity: 0.35 }).replace("<path", '<path transform="translate(170 130)"'),
    `<path d="M450 130v520M170 390h560" stroke="${g(0.08)}" stroke-width="22"/>`,
    k.rect(150, 110, 600, 560, 0.08, 'fill-opacity="0" stroke="#141414" stroke-width="40"'),
    k.light(620, 700, 420, 300, 0.45),
    k.table(C, 860, { t: 0.32 }),
    k.grain(C, 880, 1200, { t: 0.16, seed: 3 }),
    k.candle(700, 900, 230, { lit: true }),
    k.shade(420, 1010, 260, 50, 0.45),
    k.paw(400, 980, 300, { rot: -70, t: 0.07 }),
  ], { seed: 11 }),

  // p1 scene: a small house on a rainy night, one window lit
  "house-rain": svg(S, [
    k.sky(S, 0.42, 0.68),
    k.mist(600, 520, 700, 120, 0.35),
    k.ridge({ y: 570, amp: 40, t: 0.5, seed: 4 }),
    k.leafyTree(170, 650, 460, { t: 0.05, seed: 5 }),
    k.house(430, 400, 330, 250, { t: 0.05, lit: [2] }),
    k.tree(1010, 660, 560, { t: 0.04, seed: 12, depth: 8 }),
    k.ground(S, 640, 0.08),
    `<path d="M560 640h150l70 160H470Z" fill="${g(0.28)}"/>`,
    k.light(590, 560, 140, 50, 0.25),
    k.rain(S, { count: 340, t: 0.92, opacity: 0.4 }),
    k.rain(S, { count: 120, t: 0.05, opacity: 0.25, seed: 9, len: 60 }),
  ], { seed: 2 }),

  // p1 photo (n5): the dry paw on a wooden table
  paw: svg(P, [
    k.fill(P, 0.18),
    k.light(600, 380, 700, 420, 0.7),
    k.table(P, 330, { t: 0.4, edge: 0.3 }),
    k.grain(P, 340, 900, { t: 0.22, seed: 8, count: 26 }),
    k.shade(600, 660, 330, 70, 0.55),
    k.paw(620, 600, 420, { rot: -80, t: 0.07 }),
  ], { seed: 5 }),

  // p2 scene: an empty armchair by the fire at midnight
  fireside: svg(S, [
    k.fill(S, 0.1),
    k.light(760, 520, 520, 360, 0.55),
    k.rect(0, 600, 1200, 200, 0.16),
    k.fireplace(610, 610, 330, 330, { seed: 8 }),
    k.rect(660, 245, 60, 26, 0.05),
    `<circle cx="690" cy="236" r="26" fill="${g(0.6)}" stroke="${g(0.05)}" stroke-width="8"/><path d="M690 236v-16M690 236l10 8" stroke="${g(0.05)}" stroke-width="4"/>`,
    k.candle(860, 270, 60, { lit: false }),
    k.light(780, 680, 360, 90, 0.4),
    k.armchair(380, 760, 330, { t: 0.04 }),
  ], { seed: 6 }),

  // p2 photo (n11): the big machine at the factory, on a bright morning
  factory: svg(P, [
    k.sky(P, 0.88, 0.96),
    k.light(950, 120, 400, 300, 0.8),
    `<path d="M0 0H1200V90H0Z" fill="${g(0.25)}"/>`,
    ...[120, 360, 600, 840, 1080].map((x) => k.rect(x - 8, 0, 16, 900, 0.3)),
    k.gear(430, 470, 230, { t: 0.08, teeth: 22 }),
    k.gear(760, 360, 130, { t: 0.1, teeth: 14 }),
    k.gear(880, 620, 170, { t: 0.06, teeth: 18 }),
    `<path d="M430 240L760 230M430 700L880 790" stroke="${g(0.12)}" stroke-width="16"/>`,
    k.ground(P, 820, 0.2),
    k.person(1080, 830, 230, { dress: "trousers", hat: "cap", t: 0.05 }),
  ], { seed: 7 }),

  // p2 cliffhanger / p3 scene: a man in a dark suit at the gate, from behind
  "gate-man": svg(S, [
    k.sky(S, 0.82, 0.92),
    k.ridge({ y: 420, amp: 30, t: 0.7, seed: 9 }),
    k.leafyTree(980, 520, 420, { t: 0.18, seed: 33 }),
    k.house(160, 330, 300, 200, { t: 0.3, lit: [] }),
    k.ground(S, 520, 0.55),
    `<path d="M560 520h100l120 280H420Z" fill="${g(0.75)}"/>`,
    k.fence(-20, 1240, 610, 120, { t: 0.1, gap: [520, 700] }),
    k.rect(525, 470, 14, 150, 0.1),
    k.rect(690, 470, 14, 150, 0.1),
    k.person(612, 760, 340, { dress: "suit", hat: "top", t: 0.04 }),
    k.shade(612, 760, 120, 18, 0.5),
  ], { seed: 8 }),

  // p3 photo (n6): an envelope and some money on the table
  money: svg(P, [
    k.fill(P, 0.3),
    k.light(600, 420, 640, 420, 0.6),
    k.grain(P, 0, 900, { t: 0.2, seed: 12, count: 30 }),
    k.letter(470, 430, 520, { envelope: true, rot: -8, seal: 0.15 }),
    k.coins(860, 610, 70, { n: 7 }),
  ], { seed: 9 }),

  // p4 photo (n3): the candle has just gone out
  "candle-smoke": svg(P, [
    k.fill(P, 0.08),
    k.rect(780, 120, 260, 360, 0.2),
    `<path d="M910 120v360M780 300h260" stroke="${g(0.05)}" stroke-width="14"/>`,
    k.table(P, 690, { t: 0.14, edge: 0.05 }),
    k.light(560, 620, 300, 200, 0.18),
    k.candle(560, 720, 330, { lit: false, smoke: true, wax: 0.7 }),
  ], { seed: 10 }),

  // p4 photo (n9): the front door from inside, with its lock at the top
  "door-lock": svg(P, [
    k.fill(P, 0.12),
    k.door(380, 60, 440, 900, { t: 0.22, frame: 0.05 }),
    k.bolt(520, 130, 170, { t: 0.05 }),
    k.bolt(520, 560, 150, { t: 0.05, open: true }),
    `<path d="M380 893h440" stroke="${g(0.9)}" stroke-width="6" opacity="0.7"/>`,
    k.light(600, 900, 300, 30, 0.4),
    k.light(100, 450, 160, 400, 0.15),
  ], { seed: 12 }),
};

export default drawings;
