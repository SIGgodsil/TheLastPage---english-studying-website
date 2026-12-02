// The Girl from Nam Xuong: our own ink drawings.
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;
const C = SIZE.cover;

/** A plain room wall lit by an oil lamp, with a floor. */
const room = (size, lampX, lampY, floorY) => [
  k.fill(size, 0.16),
  k.light(lampX, lampY - 120, 620, 460, 0.55),
  k.rect(0, floorY, size[0], size[1] - floorY, 0.1),
  k.light(lampX, floorY + 20, 420, 60, 0.25),
];

const drawings = {
  // Cover: Vu Nuong at the river bank at dusk, a lamp in her hand
  cover: svg(C, [
    k.sky(C, 0.7, 0.92),
    k.moon(640, 250, 60, { t: 0.98 }),
    k.peaks({ x1: 920, y: 560, amp: 200, t: 0.62, seed: 5 }),
    k.mist(450, 560, 600, 90, 0.8),
    k.ridge({ x1: 920, y: 640, amp: 40, t: 0.45, seed: 3 }),
    k.rect(0, 660, 900, 540, 0.78),
    k.ripples([900], 670, 1000, { count: 30, t: 0.55, opacity: 0.6 }),
    k.light(640, 700, 60, 300, 0.35),
    k.bamboo(120, 1050, 700, { t: 0.05, seed: 4, canes: 6 }),
    k.reeds(0, 900, 1060, 120, { t: 0.08, seed: 6 }),
    k.ground(C, 1040, 0.08),
    k.person(470, 1060, 360, { dress: "ao", hat: "non", t: 0.04 }),
    k.lantern(532, 936, 46, { t: 0.06 }),
  ], { seed: 21 }),

  // p1 scene: a quiet village gate with bamboo, long ago
  village: svg(S, [
    k.sky(S, 0.86, 0.95),
    k.peaks({ y: 470, amp: 220, t: 0.72, seed: 3 }),
    k.mist(600, 470, 800, 90, 0.8),
    k.ridge({ y: 560, amp: 50, t: 0.55, seed: 7 }),
    k.mist(500, 590, 700, 60, 0.6),
    k.bamboo(200, 700, 520, { t: 0.06, seed: 2 }),
    k.vnGate(470, 690, 260, 300, { t: 0.08 }),
    k.bamboo(980, 710, 600, { t: 0.04, seed: 9, canes: 9 }),
    k.ground(S, 690, 0.42),
    k.person(820, 740, 130, { dress: "ao", hat: "non", t: 0.04 }),
    k.ground(S, 760, 0.3),
  ], { seed: 3 }),

  // p1 picture (n6): Truong Sinh walks away down the long road to the war
  "soldier-road": svg(P, [
    k.sky(P, 0.8, 0.94),
    k.peaks({ y: 420, amp: 180, t: 0.7, seed: 8 }),
    k.mist(600, 430, 800, 80, 0.8),
    k.ridge({ y: 520, amp: 30, t: 0.55, seed: 2 }),
    k.ground(P, 520, 0.62),
    `<path d="M560 520h40l300 380H260Z" fill="${g(0.82)}"/>`,
    k.reeds(0, 420, 640, 90, { t: 0.2, seed: 4 }),
    k.reeds(780, 1200, 660, 110, { t: 0.18, seed: 7 }),
    k.person(590, 640, 140, { dress: "trousers", hat: "helmet", t: 0.06, walk: true }),
    k.sword(640, 600, 150, { rot: 12, t: 0.06 }),
    k.person(200, 900, 260, { dress: "ao", t: 0.04 }),
  ], { seed: 4 }),

  // p1 picture (n13): a mother and her child by an oil lamp, her shadow on the wall
  "shadow-wall": svg(P, [
    ...room(P, 900, 790, 760),
    k.wallShadow(k.sitter(600, 790, 300, { t: 0.02, hat: "bun", lean: -0.05 }), 900, 820, 1.8, { opacity: 0.6 }),
    k.sitter(600, 790, 300, { t: 0.03, hat: "bun", lean: -0.05 }),
    k.sitter(750, 800, 170, { t: 0.03, lean: 0.08 }),
    k.oilLamp(900, 790, 110),
  ], { seed: 5 }),

  // p2 scene: at the grave, the father holds out his arms; the boy turns away
  "grave-hill": svg(S, [
    k.sky(S, 0.74, 0.9),
    k.peaks({ y: 430, amp: 150, t: 0.66, seed: 12 }),
    k.mist(600, 440, 800, 80, 0.75),
    k.ridge({ y: 560, amp: 70, t: 0.4, seed: 14 }),
    `<path d="M520 620Q600 520 690 620Z" fill="${g(0.25)}"/>`,
    k.incense(600, 640, 90),
    k.ground(S, 620, 0.3),
    k.person(380, 760, 260, { dress: "trousers", arms: "out", t: 0.04 }),
    k.child(820, 760, 150, { t: 0.04 }),
    k.leafyTree(1080, 640, 420, { t: 0.06, seed: 8 }),
  ], { seed: 6 }),

  // p3 scene: the wide Hoang Giang river under a pale sky
  river: svg(S, [
    k.sky(S, 0.82, 0.95),
    k.peaks({ y: 380, amp: 160, t: 0.74, seed: 21 }),
    k.mist(600, 390, 900, 70, 0.85),
    k.ridge({ y: 430, amp: 25, t: 0.58, seed: 3, steps: 14 }),
    k.rect(0, 440, 1200, 360, 0.8),
    k.ripples(S, 450, 800, { count: 40, t: 0.55, opacity: 0.55 }),
    k.boat(820, 520, 120, { t: 0.2 }),
    k.reeds(0, 380, 800, 150, { t: 0.08, seed: 9 }),
    k.bamboo(80, 800, 560, { t: 0.05, seed: 13, canes: 5 }),
  ], { seed: 7 }),

  // p3 picture (n8): a man and a boy by a small lamp; a shadow on the wall
  "lamp-shadow": svg(P, [
    ...room(P, 380, 780, 770),
    k.wallShadow(k.sitter(640, 780, 330, { t: 0.02 }), 380, 840, 1.9, { opacity: 0.6 }),
    k.oilLamp(380, 800, 110),
    k.sitter(650, 810, 330, { t: 0.03 }),
    k.sitter(860, 815, 190, { t: 0.03 }),
  ], { seed: 8 }),

  // p4 scene: a small boat on a big, rough sea
  "storm-boat": svg(S, [
    k.sky(S, 0.32, 0.6),
    k.mist(300, 200, 500, 120, 0.25, 0.8),
    k.mist(900, 300, 500, 100, 0.2, 0.8),
    k.rect(0, 430, 1200, 370, 0.3),
    k.waves(S, 440, 800, { rows: 11, t: 0.85, opacity: 0.6 }),
    k.boat(600, 520, 200, { t: 0.05 }),
    `<path d="M600 500V360" stroke="${g(0.05)}" stroke-width="6"/><path d="M600 365L690 470H600Z" fill="${g(0.1)}"/>`,
    k.rain(S, { count: 260, t: 0.85, opacity: 0.35, slant: 18 }),
  ], { seed: 9 }),

  // p4 photo (n7): the golden hairpin on a cloth
  hairpin: svg(P, [
    k.fill(P, 0.3),
    k.light(600, 450, 640, 420, 0.65),
    `<path d="M120 240Q600 160 1080 260L1120 760Q620 700 80 780Z" fill="${g(0.72)}"/>`,
    `<path d="M200 300Q600 240 1000 320M180 520Q600 460 1040 540M160 700Q600 640 1060 700" stroke="${g(0.6)}" stroke-width="3" fill="none"/>`,
    k.shade(600, 520, 360, 40, 0.35),
    `<g transform="rotate(-14 600 470)"><rect x="300" y="458" width="560" height="16" rx="8" fill="${g(0.45)}" stroke="${g(0.1)}" stroke-width="4"/><path d="M860 466l60 0" stroke="${g(0.1)}" stroke-width="6" stroke-linecap="round"/><circle cx="300" cy="466" r="46" fill="${g(0.5)}" stroke="${g(0.1)}" stroke-width="6"/><path d="M300 420l14 32 34 4-26 22 8 34-30-18-30 18 8-34-26-22 34-4Z" fill="${g(0.85)}"/></g>`,
  ], { seed: 10 }),

  // p4 picture (n10): a beautiful boat with bright flags on the misty river
  "dragon-boat": svg(P, [
    k.sky(P, 0.86, 0.96),
    k.peaks({ y: 420, amp: 160, t: 0.76, seed: 31 }),
    k.mist(600, 430, 900, 120, 0.9),
    k.rect(0, 470, 1200, 430, 0.84),
    k.ripples(P, 480, 900, { count: 34, t: 0.6, opacity: 0.5, seed: 2 }),
    k.mist(600, 600, 700, 60, 0.6),
    `<path d="M300 620Q600 700 900 610L940 560L900 590Q600 650 330 600L280 540Z" fill="${g(0.1)}"/>`,
    k.vnRoof(470, 590, 260, 70, { t: 0.12 }),
    k.rect(500, 560, 200, 30, 0.12),
    k.flag(340, 600, 150, { t: 0.14, dir: 1 }),
    k.flag(420, 595, 190, { t: 0.14, dir: 1, wave: 0.03 }),
    k.flag(780, 590, 190, { t: 0.14, dir: 1 }),
    k.flag(870, 600, 150, { t: 0.14, dir: 1, wave: 0.02 }),
    k.person(600, 560, 110, { dress: "ao", t: 0.08 }),
    k.light(600, 520, 220, 160, 0.4),
  ], { seed: 11 }),
};

export default drawings;
