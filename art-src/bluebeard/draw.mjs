// Bluebeard: our own drawings (the rest are Doré's 1862 plates).
import * as k from "../_kit/kit.mjs";

const { SIZE, svg, g } = k;
const S = SIZE.scene;
const P = SIZE.photo;

/** A round castle tower with a pointed roof and one high window. */
const tower = (x, y, w, h, { t = 0.08, lit = true } = {}) =>
  `${k.rect(x - w / 2, y - h, w, h, t)}<path d="M${x - w * 0.62} ${y - h}L${x} ${y - h - w * 1.1}L${x + w * 0.62} ${y - h}Z" fill="${g(t)}"/>` +
  `${k.windowPane(x - w * 0.14, y - h + w * 0.25, w * 0.28, w * 0.4, { lit, bars: false })}`;

const drawings = {
  // p1 photo (n5): a ring of keys on the table, one small key apart
  keys: svg(P, [
    k.fill(P, 0.25),
    k.light(600, 420, 640, 420, 0.6),
    k.grain(P, 0, 900, { t: 0.18, seed: 6, count: 26 }),
    `<circle cx="520" cy="420" r="120" fill="none" stroke="${g(0.1)}" stroke-width="14"/>`,
    ...[-60, -25, 10, 45, 80, 115].map((a, i) => k.key(520 + Math.cos((a * Math.PI) / 180) * 120, 420 + Math.sin((a * Math.PI) / 180) * 120, 230 + i * 10, { rot: a, t: 0.1 })),
    k.shade(860, 680, 140, 26, 0.5),
    k.key(780, 660, 170, { rot: -10, t: 0.5 }),
  ], { seed: 61 }),

  // p1 cliffhanger / p2 scene: a small door at the end of a long stone hall
  "small-door": svg(S, [
    k.fill(S, 0.08),
    `<path d="M0 0L480 260V560L0 800Z" fill="${g(0.18)}"/><path d="M1200 0L720 260V560L1200 800Z" fill="${g(0.15)}"/><path d="M0 800L480 560H720L1200 800Z" fill="${g(0.24)}"/>`,
    k.rect(480, 260, 240, 300, 0.12),
    k.door(560, 400, 80, 160, { t: 0.2, arch: true, frame: 0.04 }),
    k.light(600, 480, 140, 120, 0.2),
    k.candle(260, 640, 120, { t: 0.06 }),
    k.light(260, 520, 260, 260, 0.25),
  ], { seed: 62 }),

  // p2 photo (n8): the small key with a dark spot that will not wash off
  "key-spot": svg(P, [
    k.fill(P, 0.3),
    k.light(600, 450, 600, 400, 0.65),
    `<path d="M140 260Q600 180 1060 270L1100 740Q620 690 100 760Z" fill="${g(0.82)}"/>`,
    k.shade(620, 520, 380, 40, 0.35),
    k.key(330, 470, 600, { rot: -8, t: 0.4 }),
    `<ellipse cx="700" cy="438" rx="34" ry="22" fill="${g(0.08)}" opacity="0.85"/>`,
    `<path d="M240 590q60 30 140 10" stroke="${g(0.55)}" stroke-width="5" fill="none" opacity="0.5"/>`,
  ], { seed: 63 }),

  // p2 cliffhanger / p3 scene: the castle tower against a pale sky
  tower: svg(S, [
    k.sky(S, 0.7, 0.9),
    k.mist(400, 300, 500, 80, 0.5),
    k.ridge({ y: 620, amp: 40, t: 0.55, seed: 4 }),
    k.rect(200, 470, 700, 330, 0.12),
    ...[220, 300, 380, 460, 540, 620, 700, 780, 860].map((x) => k.rect(x, 440, 40, 34, 0.12)),
    tower(760, 800, 150, 600, { t: 0.08 }),
    tower(330, 800, 110, 420, { t: 0.1, lit: false }),
    k.flag(760, 70, 60, { t: 0.08 }),
    k.ground(S, 760, 0.3),
  ], { seed: 64 }),

  // p3 cliffhanger / p4 scene: a cloud of dust on the long road
  "dust-road": svg(S, [
    k.sky(S, 0.86, 0.96),
    k.ridge({ y: 460, amp: 30, t: 0.65, seed: 9 }),
    k.ground(S, 480, 0.6),
    `<path d="M580 480h40l420 320H160Z" fill="${g(0.8)}"/>`,
    k.mist(600, 470, 160, 70, 0.9, 0.85),
    k.mist(560, 450, 100, 50, 0.7, 0.8),
    k.rider(580, 500, 40, { t: 0.15 }),
    k.rider(630, 498, 40, { t: 0.15, dir: -1 }),
    k.leafyTree(180, 600, 300, { t: 0.1, seed: 3 }),
    k.reeds(800, 1220, 760, 100, { t: 0.3, seed: 8, count: 40 }),
  ], { seed: 65 }),
};

export default drawings;
