// The Ghost of the Kapok Tree: our own ink drawings.
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;
const C = SIZE.cover;

/** A tall kapok tree (cây gạo): straight trunk, wide roots, flat tiers of branches. */
export function kapok(x, y, h, { t = 0.05, seed = 7 } = {}) {
  const r = k.rng(seed);
  const tw = h * 0.07;
  let out = `<path d="M${x - tw * 2.6} ${y}Q${x - tw} ${y - h * 0.05} ${x - tw * 0.6} ${y - h * 0.25}L${x - tw * 0.35} ${y - h}h${tw * 0.7}L${x + tw * 0.6} ${y - h * 0.25}Q${x + tw} ${y - h * 0.05} ${x + tw * 2.8} ${y}Z" fill="${g(t)}"/>`;
  let br = "";
  let leaves = "";
  for (let i = 0; i < 6; i++) {
    const by = y - h * (0.42 + i * 0.1);
    const len = h * (0.36 - i * 0.045);
    for (const s of [-1, 1]) {
      const ex = x + s * len * (0.8 + r() * 0.3);
      const ey = by - len * (0.12 + r() * 0.12);
      br += `M${x} ${by}Q${x + s * len * 0.5} ${by + len * 0.02} ${ex} ${ey}`;
      for (let j = 0; j < 7; j++) {
        const lx = x + s * len * (0.3 + r() * 0.8);
        const ly = by - len * (0.05 + r() * 0.2);
        leaves += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="${(h * (0.008 + r() * 0.01)).toFixed(1)}"/>`;
      }
    }
  }
  out += `<path d="${br}" stroke="${g(t)}" stroke-width="${h * 0.012}" fill="none" stroke-linecap="round"/><g fill="${g(t)}">${leaves}</g>`;
  return out;
}

/** A small pale shape far away: only a soft blur, never a face. */
const pale = (x, y, h) => `<ellipse cx="${x}" cy="${y - h / 2}" rx="${h * 0.18}" ry="${h / 2}" fill="${g(0.92)}" opacity="0.7" filter="url(#blur4)"/>`;

/** A few stars inside a box. */
const starsIn = (x, y, w, h, n, seed) => {
  const r = k.rng(seed);
  return Array.from({ length: n }, () => `<circle cx="${(x + r() * w).toFixed(1)}" cy="${(y + r() * h).toFixed(1)}" r="${(1.5 + r() * 2).toFixed(1)}" fill="${g(0.9)}"/>`).join("");
};

const drawings = {
  // Cover: the big kapok tree alone under the full moon
  cover: svg(C, [
    k.sky(C, 0.22, 0.48),
    k.moon(450, 300, 110, { halo: 2.6 }),
    k.stars(C, { count: 40, maxY: 0.3 }),
    k.ridge({ x1: 920, y: 900, amp: 40, t: 0.14, seed: 3 }),
    kapok(450, 1040, 900, { t: 0.03, seed: 5 }),
    k.ground(C, 1030, 0.04),
    k.reeds(0, 900, 1040, 110, { t: 0.04, seed: 2, count: 70 }),
  ], { seed: 71 }),

  // p1 scene: a house by the river in the evening
  "river-house": svg(S, [
    k.sky(S, 0.6, 0.85),
    k.ridge({ y: 400, amp: 40, t: 0.5, seed: 4 }),
    k.rect(0, 440, 1200, 360, 0.7),
    k.ripples(S, 450, 800, { count: 30, t: 0.85, opacity: 0.4 }),
    `<path d="M-20 520Q300 470 700 500Q820 520 960 800H-20Z" fill="${g(0.2)}"/>`,
    k.vnHouse(330, 520, 280, 200, { t: 0.08, lit: true }),
    k.bamboo(120, 560, 420, { t: 0.05, seed: 6, canes: 5 }),
    k.leafyTree(620, 540, 320, { t: 0.07, seed: 9 }),
    k.boat(900, 600, 150, { t: 0.15 }),
  ], { seed: 72 }),

  // p1 photo (n4): a girl walks alone on the village road at dusk
  "girl-road": svg(P, [
    k.sky(P, 0.62, 0.86),
    k.ridge({ y: 480, amp: 30, t: 0.45, seed: 7 }),
    k.ground(P, 500, 0.4),
    `<path d="M570 500h60l360 400H210Z" fill="${g(0.68)}"/>`,
    kapok(1000, 520, 380, { t: 0.1, seed: 9 }),
    k.reeds(0, 400, 620, 100, { t: 0.15, seed: 3 }),
    k.person(560, 760, 260, { dress: "ao", t: 0.05, walk: true }),
  ], { seed: 73 }),

  // p1 cliffhanger / p2 scene: the kapok tree at night, alone in the field
  "kapok-night": svg(S, [
    k.sky(S, 0.14, 0.32),
    k.stars(S, { count: 60, maxY: 0.5, seed: 9 }),
    k.mist(600, 600, 900, 60, 0.25),
    k.ground(S, 640, 0.08),
    kapok(640, 660, 620, { t: 0.03, seed: 11 }),
    k.reeds(0, 1200, 680, 120, { t: 0.05, seed: 7, count: 80 }),
  ], { seed: 74 }),

  // p2 photo (n7): an old coffin half hidden in the grass under the tree
  coffin: svg(P, [
    k.sky(P, 0.3, 0.5),
    k.ground(P, 430, 0.2),
    kapok(940, 560, 560, { t: 0.1, seed: 17 }),
    k.coffin(320, 680, 520, { t: 0.1, lid: 0.25 }),
    k.reeds(0, 1200, 900, 220, { t: 0.08, seed: 4, count: 90 }),
    k.mist(600, 760, 600, 60, 0.3),
  ], { seed: 75 }),

  // p2 cliffhanger / p3 scene: the front door at night, an oil lamp beside it
  "door-lamp": svg(S, [
    k.fill(S, 0.1),
    k.rect(150, 140, 900, 660, 0.18),
    k.vnRoof(600, 160, 1100, 140, { t: 0.04 }),
    k.door(470, 260, 260, 540, { t: 0.24, frame: 0.05 }),
    k.rect(780, 640, 140, 160, 0.08),
    k.oilLamp(850, 640, 110),
    k.ground(S, 790, 0.06),
  ], { seed: 76 }),

  // p3 picture (n8): the door stands open; outside is only the dark night
  "open-door": svg(P, [
    k.fill(P, 0.16),
    k.light(260, 640, 360, 320, 0.4),
    `<path d="M440 100h380v780H440Z" fill="${g(0.03)}"/>`,
    starsIn(450, 110, 360, 300, 18, 12),
    k.mist(630, 780, 200, 50, 0.15),
    `<path d="M440 100L300 60V920L440 880Z" fill="${g(0.26)}"/>`,
    `<path d="M440 100h380v780H440Z" fill="none" stroke="${g(0.06)}" stroke-width="30"/>`,
    k.oilLamp(220, 800, 120),
  ], { seed: 77 }),

  // p3 cliffhanger / p4 scene: under the moon, two small pale shapes far off by the tree
  "kapok-moon": svg(S, [
    k.sky(S, 0.2, 0.42),
    k.moon(860, 170, 70, { halo: 2.4 }),
    k.mist(600, 560, 900, 80, 0.35),
    k.ground(S, 600, 0.12),
    kapok(420, 620, 560, { t: 0.04, seed: 13 }),
    pale(580, 612, 46),
    pale(612, 614, 38),
    k.reeds(0, 1200, 800, 160, { t: 0.04, seed: 9, count: 80 }),
  ], { seed: 78 }),

  // p4 photo (j1): the priest stands with his sword raised, seen from behind
  priest: svg(P, [
    k.sky(P, 0.3, 0.55),
    k.moon(300, 200, 50),
    k.ground(P, 640, 0.14),
    kapok(980, 660, 560, { t: 0.08, seed: 15 }),
    k.incense(340, 760, 90),
    k.person(600, 900, 520, { dress: "robe", hat: "bun", arms: "up", t: 0.03 }),
    k.sword(704, 330, 230, { rot: 8, t: 0.05 }),
  ], { seed: 79 }),
};

export default drawings;
