// The Upper Berth: our own drawings.
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;
const C = SIZE.cover;

/** Two bunk beds, one above the other, with half-drawn curtains. */
function bunks(x, y, w, h, { t = 0.12, upperOpen = 0.5, dark = 0.04 } = {}) {
  const bed = h / 2;
  let out = k.rect(x - 20, y - h - 30, w + 40, h + 30, t);
  for (const [i, open] of [[0, upperOpen], [1, 0.75]]) {
    const top = y - h + i * bed;
    out += k.rect(x, top + 16, w, bed - 40, dark);
    out += k.rect(x, top + bed - 28, w, 28, t + 0.1);
    out += `<path d="M${x} ${top + 12}h${w}" stroke="${g(0.05)}" stroke-width="8"/>`;
    const cw = w * (1 - open);
    for (let c = 0; c < 6; c++) out += `<path d="M${x + (cw * c) / 6} ${top + 14}q14 ${bed * 0.4} 0 ${bed - 44}" stroke="${g(0.35)}" stroke-width="${cw / 6}" opacity="0.9"/>`;
  }
  out += k.rect(x - 30, y - h - 30, 22, h + 40, 0.06) + k.rect(x + w + 8, y - h - 30, 22, h + 40, 0.06);
  return out;
}

/** A ship cabin wall of wooden panels. */
const cabinWall = (size, t = 0.24) => [
  k.fill(size, t),
  ...Array.from({ length: 9 }, (_, i) => `<path d="M${(i * size[0]) / 8} 0V${size[1]}" stroke="${g(t - 0.08)}" stroke-width="6"/>`),
];

const drawings = {
  // Cover: the steamship at night under the moon
  cover: svg(C, [
    k.sky(C, 0.2, 0.45),
    k.stars(C, { count: 70, maxY: 0.45 }),
    k.moon(650, 260, 55),
    k.rect(0, 720, 900, 480, 0.2),
    k.light(650, 800, 60, 300, 0.25),
    k.waves(C, 730, 1200, { rows: 10, t: 0.6, opacity: 0.5 }),
    k.steamship(110, 760, 680, { t: 0.04 }),
    k.mist(450, 700, 600, 60, 0.35),
  ], { seed: 31 }),

  // p1 scene: the big steamship on the ocean
  steamship: svg(S, [
    k.sky(S, 0.78, 0.93),
    k.mist(300, 220, 400, 80, 0.5),
    k.rect(0, 520, 1200, 280, 0.6),
    k.waves(S, 530, 800, { rows: 9, t: 0.25, opacity: 0.5 }),
    k.steamship(220, 560, 760, { t: 0.06 }),
    `<path d="M200 568Q600 590 1000 566" stroke="${g(0.9)}" stroke-width="6" fill="none" opacity="0.6"/>`,
  ], { seed: 32 }),

  // p1 photo (n6): the small cabin with two beds, one above the other
  bunks: svg(P, [
    ...cabinWall(P),
    k.porthole(980, 300, 80, { outside: 0.75 }),
    k.light(980, 300, 260, 200, 0.3),
    bunks(160, 860, 640, 720, { upperOpen: 0.45 }),
    k.rect(0, 860, 1200, 40, 0.1),
  ], { seed: 33 }),

  // p1 cliffhanger / p2 scene: the small round window is open
  "porthole-open": svg(S, [
    ...cabinWall(S, 0.2),
    k.porthole(640, 380, 170, { open: true, outside: 0.3 }),
    `<clipPath id="ph"><circle cx="640" cy="380" r="170"/></clipPath><g clip-path="url(#ph)">${k.moon(720, 300, 30, { halo: 2 })}${k.waves(S, 420, 560, { rows: 5, t: 0.7, opacity: 0.6, seed: 4 })}</g>`,
    k.light(640, 600, 400, 200, 0.18),
    `<path d="M600 560q6 40 0 70M680 560q-6 50 4 90" stroke="${g(0.55)}" stroke-width="5" fill="none" opacity="0.6"/>`,
  ], { seed: 34 }),

  // p2 photo (n1): the captain on the deck at night
  captain: svg(P, [
    k.sky(P, 0.25, 0.5),
    k.stars(P, { count: 50, maxY: 0.5 }),
    k.rect(0, 520, 1200, 380, 0.3),
    k.waves(P, 530, 700, { rows: 5, t: 0.6, opacity: 0.4 }),
    k.rect(0, 640, 1200, 260, 0.12),
    `<path d="M0 600H1200M0 640H1200" stroke="${g(0.05)}" stroke-width="10"/>`,
    ...Array.from({ length: 13 }, (_, i) => k.rect(i * 100, 600, 8, 40, 0.05)),
    k.lantern(820, 380, 70, { t: 0.06 }),
    `<path d="M820 310V0" stroke="${g(0.05)}" stroke-width="10"/>`,
    k.person(560, 880, 440, { dress: "suit", hat: "cap", t: 0.03 }),
  ], { seed: 35 }),

  // p2 cliffhanger / p3 scene: the upper bed in the dark, its curtain half open
  "upper-dark": svg(S, [
    ...cabinWall(S, 0.12),
    bunks(240, 900, 720, 820, { t: 0.08, upperOpen: 0.3, dark: 0.01 }),
    k.light(1100, 120, 200, 200, 0.15),
    `<path d="M560 395v40M720 395v60M640 395v24" stroke="${g(0.55)}" stroke-width="4" opacity="0.7"/>`,
  ], { seed: 36 }),

  // p3 picture (n5): the long, dark corridor of the ship
  corridor: svg(P, [
    k.fill(P, 0.06),
    `<path d="M0 0L520 360V560L0 900Z" fill="${g(0.2)}"/><path d="M1200 0L680 360V560L1200 900Z" fill="${g(0.16)}"/><path d="M0 900L520 560H680L1200 900Z" fill="${g(0.26)}"/><path d="M0 0L520 360H680L1200 0Z" fill="${g(0.1)}"/>`,
    ...[0.15, 0.45, 0.7].map((d) => {
      const xl = 520 * d;
      const top = 360 * d;
      const hgt = 900 - 340 * d * 2;
      return `${k.rect(xl + 30, top + 120 * (1 - d) + 20, 70 * (1 - d * 0.6), hgt * 0.55, 0.1)}${k.rect(1200 - xl - 30 - 70 * (1 - d * 0.6), top + 120 * (1 - d) + 20, 70 * (1 - d * 0.6), hgt * 0.55, 0.08)}`;
    }),
    k.light(600, 460, 120, 120, 0.25),
    k.person(600, 560, 120, { dress: "robe", t: 0.02 }),
    k.lantern(600, 120, 50, { t: 0.05, lit: false }),
  ], { seed: 37 }),

  // p3 cliffhanger / p4 scene: a lamp held up in the dark cabin
  "lamp-cabin": svg(S, [
    ...cabinWall(S, 0.08),
    k.porthole(980, 260, 70, { outside: 0.2 }),
    bunks(120, 820, 560, 700, { t: 0.08, upperOpen: 0.3, dark: 0.01 }),
    k.light(820, 380, 380, 360, 0.55),
    k.person(860, 820, 560, { dress: "suit", hat: "cap", arms: "up", t: 0.03 }),
    k.lantern(972, 236, 60, { t: 0.05 }),
  ], { seed: 38 }),
};

export default drawings;
