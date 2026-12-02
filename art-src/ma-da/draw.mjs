// The Water Ghost (Ma Da): our own ink drawings.
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;
const C = SIZE.cover;

/** A shirt laid over a rock: a body with two sleeves, wet and dark. */
const shirt = (x, y, w, t = 0.3) =>
  `<path d="M${x - w * 0.5} ${y - w * 0.3}L${x - w * 0.2} ${y - w * 0.42}Q${x} ${y - w * 0.32} ${x + w * 0.2} ${y - w * 0.42}L${x + w * 0.55} ${y - w * 0.25}L${x + w * 0.45} ${y - w * 0.08}L${x + w * 0.25} ${y - w * 0.16}L${x + w * 0.28} ${y + w * 0.12}Q${x} ${y + w * 0.2} ${x - w * 0.3} ${y + w * 0.1}L${x - w * 0.28} ${y - w * 0.16}L${x - w * 0.45} ${y - w * 0.08}Z" fill="${g(t)}" stroke="${g(0.05)}" stroke-width="4"/><path d="M${x} ${y - w * 0.32}v${w * 0.45}" stroke="${g(t - 0.12)}" stroke-width="3"/>` +
  `<path d="M${x - w * 0.1} ${y + w * 0.15}q-4 30 2 50M${x + w * 0.15} ${y + w * 0.12}q4 26 -2 44" stroke="${g(0.6)}" stroke-width="4" fill="none" opacity="0.7"/>`;

/** A small slipper seen from above. */
const slipper = (x, y, len, rot, t = 0.55) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M0 ${-len / 2}Q${len * 0.22} ${-len / 2} ${len * 0.2} 0Q${len * 0.18} ${len / 2} 0 ${len / 2}Q${-len * 0.18} ${len / 2} ${-len * 0.2} 0Q${-len * 0.22} ${-len / 2} 0 ${-len / 2}Z" fill="${g(t)}" stroke="${g(0.08)}" stroke-width="5"/><path d="M${-len * 0.19} ${-len * 0.18}Q0 ${-len * 0.05} ${len * 0.19} ${-len * 0.18}" stroke="${g(0.15)}" stroke-width="${len * 0.08}" fill="none"/></g>`;

/** A village by the river: houses among bamboo on the far bank. */
const farVillage = (y, t = 0.35) => [
  k.vnHouse(260, y, 120, 110, { t }),
  k.vnHouse(420, y + 6, 90, 80, { t }),
  k.bamboo(560, y + 10, 220, { t, seed: 5, canes: 5 }),
  k.vnHouse(700, y, 140, 120, { t }),
  k.leafyTree(900, y + 10, 200, { t, seed: 12 }),
];

const drawings = {
  // Cover: the red shirt on the big rock, the river behind
  cover: svg(C, [
    k.sky(C, 0.84, 0.95),
    k.ridge({ y: 480, amp: 40, t: 0.6, seed: 2 }),
    ...farVillage(500, 0.45),
    k.rect(0, 520, 900, 680, 0.74),
    k.ripples(C, 530, 1200, { count: 40, t: 0.5, opacity: 0.55 }),
    k.rock(420, 1000, 560, 300, 0.2),
    shirt(420, 790, 320, 0.32),
    k.reeds(0, 260, 1200, 200, { t: 0.06, seed: 3, count: 40 }),
    k.rect(0, 1150, 900, 60, 0.06),
  ], { seed: 41 }),

  // p1 scene: a small village by a big river in summer
  "village-river": svg(S, [
    k.sky(S, 0.86, 0.97),
    k.light(900, 120, 300, 200, 0.6),
    k.ridge({ y: 360, amp: 30, t: 0.68, seed: 4 }),
    ...farVillage(400, 0.38),
    k.rect(0, 410, 1200, 390, 0.78),
    k.ripples(S, 420, 800, { count: 36, t: 0.55, opacity: 0.5 }),
    k.boat(900, 520, 140, { t: 0.2 }),
    k.reeds(0, 300, 800, 160, { t: 0.08, seed: 6 }),
    k.leafyTree(1080, 800, 520, { t: 0.06, seed: 7 }),
  ], { seed: 42 }),

  // p1 photo (n11): a shirt on a big rock by the river
  "shirt-rock": svg(P, [
    k.fill(P, 0.7),
    k.ripples(P, 0, 900, { count: 50, t: 0.5, opacity: 0.5, seed: 9 }),
    k.rock(600, 860, 900, 520, 0.24),
    shirt(600, 560, 420, 0.34),
    `<path d="M560 700q-10 60 0 120M680 690q8 50 0 110" stroke="${g(0.65)}" stroke-width="5" fill="none" opacity="0.6"/>`,
  ], { seed: 43 }),

  // p1 cliffhanger / p2 scene: the quiet river, small circles on the water
  ripples: svg(S, [
    k.fill(S, 0.7),
    k.light(600, 380, 700, 300, 0.4),
    ...[[520, 420, 1], [760, 520, 0.7]].map(([x, y, sc]) =>
      [1, 2, 3, 4].map((i) => `<ellipse cx="${x}" cy="${y}" rx="${i * 70 * sc}" ry="${i * 18 * sc}" fill="none" stroke="${g(0.92 - i * 0.08)}" stroke-width="${5 - i}" opacity="${1 - i * 0.18}"/>`).join(""),
    ),
    k.reeds(0, 1200, 800, 170, { t: 0.08, seed: 12, count: 50 }),
  ], { seed: 44 }),

  // p2 picture (n7): a window at night, wet footprints on the floor
  "window-night": svg(P, [
    k.fill(P, 0.1),
    k.rect(420, 120, 360, 420, 0.3),
    `<clipPath id="wn"><rect x="420" y="120" width="360" height="420"/></clipPath><g clip-path="url(#wn)">${k.moon(700, 200, 34, { halo: 2 })}${k.bamboo(520, 560, 380, { t: 0.08, seed: 8, canes: 4 })}</g>`,
    `<path d="M600 120v420M420 330h360" stroke="${g(0.05)}" stroke-width="16"/>`,
    k.rect(400, 540, 400, 22, 0.05),
    `<path d="M420 540L120 900H1080L780 540Z" fill="${g(0.55)}" opacity="0.18"/>`,
    k.footprints(600, 590, 560, 860, 5, 56, { t: 0.45, opacity: 0.6 }),
  ], { seed: 45 }),

  // p2 cliffhanger / p3 scene: a small lamp on the river bank at night
  "lamp-bank": svg(S, [
    k.sky(S, 0.12, 0.25),
    k.stars(S, { count: 40, maxY: 0.4, seed: 8 }),
    k.ridge({ y: 330, amp: 30, t: 0.08, seed: 5 }),
    k.rect(0, 360, 1200, 440, 0.2),
    k.ripples(S, 370, 800, { count: 30, t: 0.45, opacity: 0.35 }),
    `<path d="M0 640Q500 590 1200 660V800H0Z" fill="${g(0.06)}"/>`,
    k.oilLamp(560, 660, 90),
    k.light(560, 500, 70, 160, 0.3),
    k.reeds(700, 1200, 680, 180, { t: 0.04, seed: 6, count: 40 }),
  ], { seed: 46 }),

  // p3 picture (j1): two small pink slippers on the river bank
  slippers: svg(P, [
    k.fill(P, 0.45),
    k.grain(P, 0, 900, { t: 0.3, seed: 4, count: 20 }),
    `<path d="M0 0H1200V300Q600 360 0 280Z" fill="${g(0.25)}"/>`,
    k.ripples([1200], 20, 280, { count: 16, t: 0.6, opacity: 0.5 }),
    k.shade(600, 640, 340, 60, 0.4),
    slipper(500, 600, 260, -14, 0.78),
    slipper(690, 630, 260, 10, 0.78),
    k.reeds(0, 1200, 900, 130, { t: 0.15, seed: 9, count: 40 }),
  ], { seed: 47 }),

  // p3 cliffhanger / p4 scene: under the river, light from far above
  "under-water": svg(S, [
    k.sky(S, 0.45, 0.03),
    k.rays(600, 0, 1200, 800, { count: 9, opacity: 0.35 }),
    k.light(600, -40, 500, 140, 0.5),
    ...Array.from({ length: 14 }, (_, i) => `<circle cx="${300 + ((i * 137) % 600)}" cy="${700 - i * 40}" r="${4 + (i % 4) * 2}" fill="none" stroke="${g(0.8)}" stroke-width="2" opacity="0.6"/>`),
    k.reeds(0, 1200, 820, 300, { t: 0.02, seed: 14, count: 70 }),
  ], { seed: 48 }),

  // p4 picture (n10): a memory: two boys sitting on a rock in the summer sun
  "two-boys": svg(P, [
    k.sky(P, 0.9, 0.98),
    k.light(950, 160, 300, 260, 0.8),
    `<circle cx="950" cy="160" r="60" fill="${g(1)}"/>`,
    k.ridge({ y: 470, amp: 30, t: 0.7, seed: 5 }),
    k.rect(0, 480, 1200, 420, 0.82),
    k.ripples(P, 490, 900, { count: 30, t: 0.6, opacity: 0.5 }),
    k.rock(560, 820, 560, 250, 0.2),
    k.sitter(480, 590, 170, { t: 0.05 }),
    k.sitter(640, 590, 180, { t: 0.05, lean: -0.05 }),
  ], { seed: 49 }),
};

export default drawings;
