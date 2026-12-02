// The Story of the Mosquito: our own ink drawings.
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;
const C = SIZE.cover;

/** Rice field rows running to the horizon, with small plants. */
function riceField([w, h], y0, { t = 0.5, seed = 3 } = {}) {
  const r = k.rng(seed);
  let d = "";
  for (let i = 0; i < 9; i++) {
    const y = y0 + (h - y0) * ((i / 9) ** 1.6);
    d += `M-20 ${y.toFixed(1)}Q${w / 2} ${(y - 8).toFixed(1)} ${w + 20} ${y.toFixed(1)}`;
  }
  let plants = "";
  for (let i = 0; i < 260; i++) {
    const k2 = r();
    const y = y0 + (h - y0) * k2 ** 1.6;
    const x = r() * w;
    const s = 6 + k2 * 26;
    plants += `M${x.toFixed(1)} ${y.toFixed(1)}l${(-s * 0.3).toFixed(1)} ${(-s).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}l${(s * 0.3).toFixed(1)} ${(-s).toFixed(1)}M${x.toFixed(1)} ${y.toFixed(1)}v${(-s * 1.1).toFixed(1)}`;
  }
  return `<path d="${d}" stroke="${g(t - 0.15)}" stroke-width="3" fill="none"/><path d="${plants}" stroke="${g(t - 0.3)}" stroke-width="2.5" fill="none"/>`;
}

/** A merchant boat with a big square sail. */
const sailBoat = (x, y, w, t = 0.08) =>
  `${k.boat(x, y, w, { t })}<path d="M${x} ${y - w * 0.05}V${y - w * 0.8}" stroke="${g(t)}" stroke-width="${w * 0.015}"/>` +
  `<path d="M${x + w * 0.02} ${y - w * 0.78}Q${x + w * 0.3} ${y - w * 0.5} ${x + w * 0.04} ${y - w * 0.14}Z" fill="${g(t + 0.1)}"/>` +
  `<path d="M${x + w * 0.04} ${y - w * 0.66}l${w * 0.16} ${w * 0.04}M${x + w * 0.04} ${y - w * 0.5}l${w * 0.2} ${w * 0.04}M${x + w * 0.04} ${y - w * 0.34}l${w * 0.17} ${w * 0.03}" stroke="${g(t)}" stroke-width="${w * 0.006}"/>`;

/** A small kitchen knife lying on the table (no blood, ever). */
const knife = (x, y, len, rot) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="0" y="-${len * 0.04}" width="${len * 0.36}" height="${len * 0.08}" rx="${len * 0.02}" fill="${g(0.12)}"/><path d="M${len * 0.36} -${len * 0.05}H${len * 0.9}Q${len} ${-len * 0.04} ${len} 0Q${len * 0.9} ${len * 0.04} ${len * 0.36} ${len * 0.03}Z" fill="${g(0.72)}" stroke="${g(0.2)}" stroke-width="3"/></g>`;

const drawings = {
  // Cover: a lonely boat on the river at night, an oil lamp on board
  cover: svg(C, [
    k.sky(C, 0.2, 0.45),
    k.moon(640, 280, 60),
    k.peaks({ x1: 920, y: 620, amp: 180, t: 0.14, seed: 4 }),
    k.mist(450, 640, 600, 60, 0.3),
    k.rect(0, 660, 900, 540, 0.24),
    k.ripples([900], 670, 1200, { count: 40, t: 0.6, opacity: 0.4 }),
    k.light(640, 760, 60, 280, 0.25),
    k.boat(420, 900, 420, { t: 0.04 }),
    k.oilLamp(470, 862, 60),
    k.sitter(370, 868, 90, { t: 0.04 }),
    k.reeds(0, 260, 1200, 200, { t: 0.04, seed: 5, count: 40 }),
  ], { seed: 81 }),

  // p1 scene: green rice fields and a small farmer's house
  "rice-field": svg(S, [
    k.sky(S, 0.86, 0.96),
    k.peaks({ y: 330, amp: 140, t: 0.72, seed: 6 }),
    k.mist(600, 340, 900, 60, 0.8),
    k.ground(S, 360, 0.72),
    riceField(S, 370, { t: 0.66, seed: 4 }),
    k.vnHouse(900, 390, 160, 110, { t: 0.3 }),
    k.bamboo(1020, 400, 220, { t: 0.3, seed: 3, canes: 4 }),
    k.person(360, 640, 200, { dress: "trousers", hat: "non", t: 0.06 }),
  ], { seed: 82 }),

  // p1 photo (n6): a small boat carries the coffin down the river
  "coffin-boat": svg(P, [
    k.sky(P, 0.66, 0.85),
    k.peaks({ y: 400, amp: 120, t: 0.6, seed: 8 }),
    k.mist(600, 420, 900, 70, 0.75),
    k.rect(0, 440, 1200, 460, 0.7),
    k.ripples(P, 450, 900, { count: 34, t: 0.85, opacity: 0.45 }),
    k.boat(600, 660, 620, { t: 0.08, shelter: false }),
    k.coffin(430, 615, 300, { t: 0.15, lid: 0.3 }),
    k.sitter(850, 610, 120, { t: 0.06 }),
    `<path d="M880 520L1000 700" stroke="${g(0.08)}" stroke-width="6"/>`,
  ], { seed: 83 }),

  // p1 cliffhanger / p2 scene: an old man with a stick on the mountain path
  "old-man-mountain": svg(S, [
    k.sky(S, 0.82, 0.94),
    k.peaks({ y: 380, amp: 260, t: 0.66, seed: 11 }),
    k.mist(600, 400, 900, 90, 0.85),
    k.peaks({ y: 560, amp: 160, t: 0.4, seed: 14, count: 4 }),
    k.mist(600, 580, 900, 60, 0.6),
    `<path d="M-20 800L400 640Q600 600 900 620L1220 600V800Z" fill="${g(0.25)}"/>`,
    `<path d="M300 800Q560 700 760 640" stroke="${g(0.5)}" stroke-width="40" fill="none"/>`,
    k.tree(1060, 700, 380, { t: 0.08, seed: 6, depth: 7, lean: -0.1 }),
    k.person(640, 690, 170, { dress: "robe", hat: "bun", t: 0.05 }),
    `<path d="M668 600L690 692" stroke="${g(0.05)}" stroke-width="5"/>`,
  ], { seed: 84 }),

  // p2 photo (n8): a big merchant boat at the busy river market
  "merchant-boat": svg(P, [
    k.sky(P, 0.84, 0.95),
    k.ridge({ y: 420, amp: 30, t: 0.6, seed: 3 }),
    k.vnHouse(160, 460, 160, 110, { t: 0.4 }),
    k.vnHouse(330, 466, 120, 90, { t: 0.4 }),
    k.rect(0, 470, 1200, 430, 0.74),
    k.ripples(P, 480, 900, { count: 30, t: 0.9, opacity: 0.45 }),
    sailBoat(700, 690, 520, 0.08),
    k.boat(260, 610, 160, { t: 0.2 }),
    k.boat(1060, 580, 120, { t: 0.25 }),
    k.person(600, 650, 80, { dress: "trousers", hat: "non", t: 0.08 }),
  ], { seed: 85 }),

  // p2 cliffhanger / p3 scene: a big rich house with lanterns at night
  "big-house": svg(S, [
    k.sky(S, 0.2, 0.38),
    k.stars(S, { count: 30, maxY: 0.3, seed: 6 }),
    k.vnHouse(220, 640, 760, 400, { t: 0.08, tiers: 2, lit: true }),
    k.lantern(330, 420, 60),
    k.lantern(870, 420, 60),
    k.leafyTree(110, 660, 360, { t: 0.05, seed: 7 }),
    k.leafyTree(1110, 660, 320, { t: 0.05, seed: 8 }),
    k.ground(S, 640, 0.1),
    k.rect(420, 640, 360, 26, 0.2),
  ], { seed: 86 }),

  // p3 photo (n3): rolls of fine silk on a shelf
  silk: svg(P, [
    k.fill(P, 0.3),
    k.light(600, 420, 640, 400, 0.6),
    k.rect(0, 610, 1200, 290, 0.16),
    ...[[340, 520, 0.82], [560, 520, 0.6], [780, 520, 0.9], [450, 360, 0.7], [670, 360, 0.5]].map(
      ([x, y, t]) => `<rect x="${x - 110}" y="${y - 70}" width="220" height="150" rx="14" fill="${g(t)}" stroke="${g(0.12)}" stroke-width="4"/><ellipse cx="${x + 110}" cy="${y + 5}" rx="26" ry="75" fill="${g(t - 0.1)}" stroke="${g(0.12)}" stroke-width="4"/><ellipse cx="${x + 110}" cy="${y + 5}" rx="8" ry="22" fill="${g(0.15)}"/>`,
    ),
    `<path d="M300 610Q420 700 380 820Q520 760 640 840Q760 780 900 860V610Z" fill="${g(0.88)}" opacity="0.9"/>`,
    `<path d="M380 680Q500 720 640 700M420 760Q560 790 720 770" stroke="${g(0.7)}" stroke-width="4" fill="none"/>`,
  ], { seed: 87 }),

  // p3 cliffhanger / p4 scene: a small knife beside an oil lamp on the table
  "table-knife": svg(S, [
    k.fill(S, 0.08),
    k.table(S, 520, { t: 0.24, edge: 0.08 }),
    k.grain(S, 540, 800, { t: 0.18, seed: 4 }),
    k.oilLamp(800, 600, 170),
    k.shade(520, 680, 260, 30, 0.5),
    knife(330, 660, 380, -6),
  ], { seed: 88 }),
};

export default drawings;
