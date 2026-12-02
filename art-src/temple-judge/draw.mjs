// The Judge of the Underworld Temple: our own ink drawings.
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;
const C = SIZE.cover;

/** A row of round temple pillars going into the dark. */
const pillars = (x0, x1, y, h, n, t = 0.1) =>
  Array.from({ length: n }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / (n - 1);
    return `${k.rect(x - h * 0.05, y - h, h * 0.1, h, t)}${k.rect(x - h * 0.07, y - h * 0.04, h * 0.14, h * 0.04, t)}`;
  }).join("");

/** Two tall temple doors with metal studs, closed. */
const bigDoors = (x, y, w, h, t = 0.12) => {
  let out = `${k.rect(x - w / 2 - 30, y - h - 30, w + 60, h + 30, 0.05)}${k.rect(x - w / 2, y - h, w / 2 - 4, h, t)}${k.rect(x + 4, y - h, w / 2 - 4, h, t)}`;
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 4; c++)
      for (const side of [-1, 1]) {
        const cx = x + side * (w * 0.08 + c * w * 0.1);
        out += `<circle cx="${cx}" cy="${y - h + h * 0.12 + r * h * 0.15}" r="${w * 0.012}" fill="${g(t + 0.3)}"/>`;
      }
  out += `<circle cx="${x - 26}" cy="${y - h * 0.5}" r="${w * 0.03}" fill="none" stroke="${g(t + 0.35)}" stroke-width="6"/><circle cx="${x + 26}" cy="${y - h * 0.5}" r="${w * 0.03}" fill="none" stroke="${g(t + 0.35)}" stroke-width="6"/>`;
  return out;
};

const drawings = {
  // Cover: an old temple high on a misty mountain
  cover: svg(C, [
    k.sky(C, 0.7, 0.92),
    k.peaks({ x1: 920, y: 520, amp: 320, t: 0.62, seed: 3 }),
    k.mist(450, 560, 600, 120, 0.85),
    k.peaks({ x1: 920, y: 820, amp: 260, t: 0.35, seed: 8, count: 3 }),
    k.vnHouse(340, 640, 260, 170, { t: 0.08, tiers: 2 }),
    k.mist(450, 860, 600, 120, 0.7),
    k.tree(140, 1200, 640, { t: 0.05, seed: 4, depth: 8, lean: 0.12 }),
    k.ground(C, 1140, 0.06),
  ], { seed: 101 }),

  // p1 scene: the old temple among tall trees
  "old-temple": svg(S, [
    k.sky(S, 0.78, 0.92),
    k.mist(600, 300, 800, 100, 0.6),
    k.leafyTree(140, 600, 520, { t: 0.1, seed: 4 }),
    k.leafyTree(1060, 600, 480, { t: 0.1, seed: 6 }),
    k.vnHouse(370, 600, 460, 300, { t: 0.08, tiers: 2 }),
    k.ground(S, 600, 0.35),
    k.rect(480, 600, 240, 30, 0.25),
    k.incense(600, 700, 90),
    k.mist(600, 640, 700, 50, 0.5),
  ], { seed: 102 }),

  // p1 photo (n7): the temple burns in the night
  "temple-fire": svg(P, [
    k.sky(P, 0.12, 0.3),
    k.smoke(600, 380, 600, 400, { t: 0.4, seed: 5 }),
    k.light(600, 520, 600, 360, 0.6),
    k.vnHouse(340, 720, 520, 320, { t: 0.04, tiers: 2 }),
    k.fire(600, 720, 560, 300, { seed: 8, count: 14 }),
    k.ground(P, 720, 0.05),
    k.person(260, 900, 230, { dress: "robe", t: 0.02 }),
  ], { seed: 103 }),

  // p1 cliffhanger / p2 scene: an old man waits at the door with a lamp
  "old-man-door": svg(S, [
    k.fill(S, 0.08),
    k.door(470, 120, 300, 640, { t: 0.2, open: 0.9, behind: 0.32, frame: 0.05 }),
    k.light(620, 500, 360, 340, 0.4),
    k.person(620, 760, 380, { dress: "robe", hat: "bun", t: 0.03 }),
    k.oilLamp(760, 520, 70),
    k.ground(S, 760, 0.12),
  ], { seed: 104 }),

  // p2 cliffhanger / p3 scene: the long dark hall of the court, pillars and incense
  "dark-hall": svg(S, [
    k.fill(S, 0.05),
    `<path d="M0 800L480 520H720L1200 800Z" fill="${g(0.16)}"/>`,
    pillars(140, 470, 800, 760, 4, 0.1),
    pillars(1060, 730, 800, 760, 4, 0.1),
    k.rect(520, 380, 160, 140, 0.12),
    k.light(600, 460, 160, 100, 0.25),
    k.incense(600, 520, 70),
    k.smoke(600, 300, 260, 200, { t: 0.5, seed: 9, opacity: 0.35 }),
  ], { seed: 105 }),

  // p3 picture (n7): a messenger in a dark robe hurries through the mist
  messenger: svg(P, [
    k.sky(P, 0.72, 0.88),
    k.mist(600, 420, 800, 140, 0.8),
    k.ground(P, 680, 0.5),
    `<path d="M560 680h80l260 220H300Z" fill="${g(0.65)}"/>`,
    k.person(600, 800, 300, { dress: "robe", hat: "non", t: 0.04, walk: true }),
    k.letter(700, 610, 70, { rot: -20, lines: false, seal: 0.2 }),
    k.mist(600, 820, 700, 60, 0.5),
  ], { seed: 106 }),

  // p3 cliffhanger / p4 scene: the great doors of the court, closed
  "big-doors": svg(S, [
    k.fill(S, 0.1),
    k.vnRoof(600, 120, 1000, 120, { t: 0.04 }),
    bigDoors(600, 760, 560, 600, 0.14),
    k.lantern(220, 300, 70),
    k.lantern(980, 300, 70),
    k.ground(S, 760, 0.18),
    k.mist(600, 760, 700, 50, 0.4),
  ], { seed: 107 }),

  // p4 picture (n4): a letter with a red seal on the table
  "letter-seal": svg(P, [
    k.fill(P, 0.25),
    k.light(600, 420, 640, 420, 0.6),
    k.grain(P, 0, 900, { t: 0.18, seed: 5, count: 26 }),
    k.letter(600, 450, 620, { rot: -5, seal: 0.15 }),
    k.incense(1000, 820, 120),
  ], { seed: 108 }),
};

export default drawings;
