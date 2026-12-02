// The Legend of Sleepy Hollow: our own drawings (the rest are Darley's 1850 plates).
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;

/** A small white country church with a pointed spire. */
const church = (x, y, w, t = 0.12) =>
  `<path d="M${x - w / 2} ${y}V${y - w * 0.55}L${x} ${y - w * 0.9}L${x + w / 2} ${y - w * 0.55}V${y}Z" fill="${g(t)}"/>` +
  `<path d="M${x - w * 0.12} ${y - w * 0.7}V${y - w * 1.3}L${x} ${y - w * 1.85}L${x + w * 0.12} ${y - w * 1.3}V${y - w * 0.7}Z" fill="${g(t)}"/>` +
  `<path d="M${x - w * 0.06} ${y}v${-w * 0.22}a${w * 0.06} ${w * 0.06} 0 0 1 ${w * 0.12} 0v${w * 0.22}Z" fill="${g(Math.max(0, t - 0.08))}"/>`;

/** A low wooden bridge over a stream. */
const bridge = (x, y, w, t = 0.08) =>
  `<path d="M${x - w / 2} ${y}Q${x} ${y - w * 0.14} ${x + w / 2} ${y}v${w * 0.04}Q${x} ${y - w * 0.09} ${x - w / 2} ${y + w * 0.04}Z" fill="${g(t)}"/>` +
  Array.from({ length: 9 }, (_, i) => {
    const px = x - w / 2 + (w * i) / 8;
    const py = y - w * 0.07 * (1 - ((px - x) / (w / 2)) ** 2);
    return `<path d="M${px} ${py}v${-w * 0.07}" stroke="${g(t)}" stroke-width="${w * 0.008}"/>`;
  }).join("") +
  `<path d="M${x - w / 2} ${y - w * 0.07}Q${x} ${y - w * 0.21} ${x + w / 2} ${y - w * 0.07}" stroke="${g(t)}" stroke-width="${w * 0.01}" fill="none"/>`;

const drawings = {
  // Cover: a dark rider on the hill road under a huge moon (Darley's thin lines vanish at shelf size)
  cover: svg(SIZE.cover, [
    k.sky(SIZE.cover, 0.2, 0.46),
    k.moon(470, 520, 230, { halo: 1.8 }),
    k.stars(SIZE.cover, { count: 40, maxY: 0.3, seed: 6 }),
    `<path d="M-20 1200V880Q300 780 520 790T920 760V1200Z" fill="${g(0.03)}"/>`,
    k.rider(470, 800, 150, { t: 0.02 }),
    k.tree(-10, 1200, 760, { t: 0.02, seed: 41, depth: 8, lean: 0.12 }),
    k.tree(900, 1200, 520, { t: 0.03, seed: 43, depth: 7, lean: -0.15 }),
    k.mist(450, 1000, 600, 90, 0.2),
  ], { seed: 55 }),

  // p1 scene: a quiet valley with a small church, a stream and old trees in the mist
  valley: svg(S, [
    k.sky(S, 0.84, 0.95),
    k.ridge({ y: 330, amp: 60, t: 0.68, seed: 3 }),
    k.mist(600, 360, 800, 80, 0.8),
    k.ridge({ y: 440, amp: 40, t: 0.5, seed: 6 }),
    church(760, 470, 120, 0.3),
    k.mist(600, 480, 800, 50, 0.6),
    k.ground(S, 520, 0.55),
    `<path d="M-20 700Q400 600 620 560T1220 540V600Q800 600 600 650T-20 800Z" fill="${g(0.82)}"/>`,
    k.tree(160, 720, 560, { t: 0.06, seed: 4, depth: 8 }),
    k.tree(1060, 640, 420, { t: 0.1, seed: 9, depth: 7 }),
    k.reeds(300, 700, 720, 80, { t: 0.15, seed: 2, count: 30 }),
  ], { seed: 51 }),

  // p2 picture (j2): Ichabod rides home alone on the dark road under big trees
  "night-road": svg(P, [
    k.sky(P, 0.2, 0.42),
    k.stars(P, { count: 50, maxY: 0.4 }),
    k.moon(860, 180, 46),
    k.ridge({ y: 560, amp: 40, t: 0.12, seed: 5 }),
    `<path d="M560 560h80l320 340H240Z" fill="${g(0.3)}"/>`,
    k.tree(180, 900, 760, { t: 0.03, seed: 15, depth: 9, lean: 0.1 }),
    k.tree(1080, 900, 700, { t: 0.03, seed: 17, depth: 9, lean: -0.1 }),
    k.rider(600, 700, 140, { t: 0.04 }),
    k.mist(600, 720, 500, 50, 0.25),
  ], { seed: 52 }),

  // p3 picture (n3): tall dark trees under the moon
  "moon-trees": svg(P, [
    k.sky(P, 0.25, 0.5),
    k.moon(600, 300, 90, { halo: 2.6 }),
    k.mist(600, 620, 800, 90, 0.3),
    k.tree(250, 900, 780, { t: 0.03, seed: 23, depth: 9 }),
    k.tree(960, 900, 820, { t: 0.03, seed: 27, depth: 9, lean: -0.05 }),
    k.ground(P, 840, 0.05),
  ], { seed: 53 }),

  // p4 scene: the old bridge by the church under the moon, the road empty
  "bridge-church": svg(S, [
    k.sky(S, 0.24, 0.45),
    k.stars(S, { count: 40, maxY: 0.35, seed: 4 }),
    k.moon(300, 170, 50),
    k.ridge({ y: 420, amp: 40, t: 0.14, seed: 8 }),
    church(920, 470, 150, 0.08),
    k.ground(S, 480, 0.12),
    `<path d="M-20 640Q600 560 1220 640V800H-20Z" fill="${g(0.35)}"/>`,
    k.ripples(S, 620, 800, { count: 16, t: 0.8, opacity: 0.35 }),
    bridge(560, 620, 560, 0.06),
    k.tree(140, 640, 520, { t: 0.04, seed: 31, depth: 8 }),
    k.mist(600, 620, 700, 60, 0.3),
  ], { seed: 54 }),
};

export default drawings;
