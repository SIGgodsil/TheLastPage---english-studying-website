// A small kit for drawing story pictures as SVG, in the style of layered ink
// silhouettes on paper (docs/TASK-IMAGES.md, our own drawings). Everything is
// drawn in greys; scripts/build-images.mjs maps grey to ink-on-paper.
//
// Tones: t = 0 is ink (black), t = 1 is paper (white).

/** A grey for tone t (0 ink … 1 paper). */
export const g = (t) => {
  const v = Math.round(Math.min(1, Math.max(0, t)) * 255);
  return `rgb(${v},${v},${v})`;
};

/** Seeded random numbers, so a picture draws the same every time. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

/** The canvas sizes for each role. */
export const SIZE = {
  scene: [1200, 800],
  photo: [1200, 900],
  cover: [900, 1200],
  square: [900, 900],
};

/**
 * A whole picture: shared filters, the layers, then paper grain and a soft
 * vignette on top so every drawing has the same printed feel.
 */
export function svg([w, h], layers, { grain = 0.1, vignette = 0.28, seed = 1 } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="softer" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter>
  <filter id="blur4" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="${seed}" result="n"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  <radialGradient id="vig" cx="50%" cy="50%" r="75%">
    <stop offset="55%" stop-color="#000" stop-opacity="0"/>
    <stop offset="100%" stop-color="#000" stop-opacity="${vignette}"/>
  </radialGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#fff" stop-opacity="1"/>
    <stop offset="100%" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="dark" cx="50%" cy="50%" r="50%">
    <stop offset="0%" stop-color="#000" stop-opacity="1"/>
    <stop offset="100%" stop-color="#000" stop-opacity="0"/>
  </radialGradient>
</defs>
${layers.flat(Infinity).filter(Boolean).join("\n")}
<rect width="${w}" height="${h}" filter="url(#grain)" opacity="${grain}"/>
<rect width="${w}" height="${h}" fill="url(#vig)"/>
</svg>
`;
}

// ---------- Skies, light and weather ----------

/** A vertical wash from tone `top` to tone `bottom`. */
export function sky([w, h], top, bottom, id = "sky") {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${g(top)}"/><stop offset="1" stop-color="${g(bottom)}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${id})"/>`;
}

/** A flat fill of the whole canvas. */
export const fill = ([w, h], t) => `<rect width="${w}" height="${h}" fill="${g(t)}"/>`;

/** A pale moon with a halo. */
export function moon(x, y, r, { halo = 3.2, t = 0.97 } = {}) {
  return `<circle cx="${x}" cy="${y}" r="${r * halo}" fill="url(#glow)" opacity="0.55"/><circle cx="${x}" cy="${y}" r="${r}" fill="${g(t)}"/>`;
}

/** A soft pool of light (lamp, candle, window glow). */
export const light = (x, y, rx, ry = rx, opacity = 0.8) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#glow)" opacity="${opacity}"/>`;

/** A soft pool of shadow. */
export const shade = (x, y, rx, ry = rx, opacity = 0.5) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#dark)" opacity="${opacity}"/>`;

/** A soft band of mist. */
export const mist = (x, y, rx, ry, opacity = 0.55, t = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${g(t)}" opacity="${opacity}" filter="url(#softer)"/>`;

/** Slanted rain streaks. */
export function rain([w, h], { count = 220, t = 0.15, opacity = 0.35, len = 38, slant = 9, seed = 7 } = {}) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const x = r() * (w + 100);
    const y = r() * h;
    const l = len * (0.6 + r() * 0.8);
    d += `M${f(x)} ${f(y)}l${f(-slant * (l / len))} ${f(l)}`;
  }
  return `<path d="${d}" stroke="${g(t)}" stroke-width="1.6" stroke-linecap="round" opacity="${opacity}" fill="none"/>`;
}

/** Stars as tiny dots. */
export function stars([w, h], { count = 60, maxY = 0.5, seed = 3, t = 0.95 } = {}) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) out += `<circle cx="${f(r() * w)}" cy="${f(r() * h * maxY)}" r="${f(0.8 + r() * 1.6)}" fill="${g(t)}" opacity="${f(0.4 + r() * 0.6)}"/>`;
  return out;
}

// ---------- Land and water ----------

/** A ridge of hills from x0 to x1 around height y, filled down to `bottom`. */
export function ridge({ x0 = -20, x1 = 1220, y, amp = 60, steps = 9, t = 0.5, seed = 1, bottom = 1300, opacity = 1 }) {
  const r = rng(seed);
  const pts = [];
  for (let i = 0; i <= steps; i++) pts.push([x0 + ((x1 - x0) * i) / steps, y - r() * amp]);
  let d = `M${x0} ${bottom}L${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [x, yy] = pts[i];
    const mx = (px + x) / 2;
    d += `Q${f(px + (x - px) * 0.25)} ${f(py)} ${f(mx)} ${f((py + yy) / 2)}T${f(x)} ${f(yy)}`;
  }
  d += `L${x1} ${bottom}Z`;
  return `<path d="${d}" fill="${g(t)}" opacity="${opacity}"/>`;
}

/** Steep mountains: sharper peaks. */
export function peaks({ x0 = -20, x1 = 1220, y, amp = 200, count = 5, t = 0.6, seed = 2, bottom = 1300 }) {
  const r = rng(seed);
  let d = `M${x0} ${bottom}L${x0} ${y}`;
  const step = (x1 - x0) / count;
  for (let i = 0; i < count; i++) {
    const px = x0 + step * (i + 0.3 + r() * 0.4);
    const py = y - amp * (0.5 + r() * 0.5);
    const vx = x0 + step * (i + 1);
    const vy = y - amp * r() * 0.25;
    d += `Q${f(px - step * 0.25)} ${f(py + amp * 0.15)} ${f(px)} ${f(py)}Q${f(px + step * 0.25)} ${f(py + amp * 0.2)} ${f(vx)} ${f(vy)}`;
  }
  d += `L${x1} ${bottom}Z`;
  return `<path d="${d}" fill="${g(t)}"/>`;
}

/** Flat ground from y down. */
export const ground = ([w, h], y, t) => `<rect x="-10" y="${y}" width="${w + 20}" height="${h - y + 10}" fill="${g(t)}"/>`;

/** Horizontal ripple lines on water between y0 and y1. */
export function ripples([w], y0, y1, { count = 26, t = 0.95, opacity = 0.5, seed = 5, width = 1.6 } = {}) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const y = y0 + (y1 - y0) * (i / count) ** 1.4;
    const x = r() * w;
    const l = 30 + r() * 160 * (0.4 + (y - y0) / (y1 - y0));
    d += `M${f(x)} ${f(y)}h${f(l)}`;
  }
  return `<path d="${d}" stroke="${g(t)}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"/>`;
}

/** Rough sea waves: rows of small arcs. */
export function waves([w], y0, y1, { rows = 9, t = 0.2, opacity = 0.7, seed = 8 } = {}) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < rows; i++) {
    const k = i / rows;
    const y = y0 + (y1 - y0) * k ** 1.3;
    const size = 18 + k * 60;
    for (let x = -size + r() * size; x < w + size; x += size * (1.6 + r())) {
      d += `M${f(x)} ${f(y + r() * size * 0.3)}q${f(size / 2)} ${f(-size * 0.45)} ${f(size)} 0`;
    }
  }
  return `<path d="${d}" stroke="${g(t)}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity="${opacity}"/>`;
}

// ---------- Trees and plants ----------

/**
 * A bare, branching tree (spooky trees, the kapok tree). Branches are drawn
 * as tapering strokes, recursively.
 */
export function tree(x, y, size, { t = 0.05, seed = 11, depth = 7, spread = 0.55, lean = 0, trunk = 0.07 } = {}) {
  const r = rng(seed);
  const parts = [];
  const grow = (x0, y0, len, ang, wdt, d) => {
    if (d === 0 || len < 4) return;
    const bend = (r() - 0.5) * 0.5;
    const x1 = x0 + Math.cos(ang) * len;
    const y1 = y0 + Math.sin(ang) * len;
    const cx = x0 + Math.cos(ang + bend) * len * 0.5;
    const cy = y0 + Math.sin(ang + bend) * len * 0.5;
    parts.push(`<path d="M${f(x0)} ${f(y0)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}" stroke-width="${f(wdt)}"/>`);
    const n = d > depth - 2 ? 2 : 2 + (r() < 0.4 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const a = ang + (i - (n - 1) / 2) * spread * (0.7 + r() * 0.6) + (r() - 0.5) * 0.3;
      grow(x1, y1, len * (0.68 + r() * 0.16), a, wdt * 0.66, d - 1);
    }
  };
  grow(x, y, size * 0.38, -Math.PI / 2 + lean, size * trunk, depth);
  // roots
  let roots = "";
  for (let i = 0; i < 5; i++) {
    const dx = (i - 2) * size * 0.07 + (r() - 0.5) * size * 0.04;
    roots += `<path d="M${f(x)} ${f(y - size * 0.05)}Q${f(x + dx * 0.6)} ${f(y)} ${f(x + dx * 1.6)} ${f(y + size * 0.02)}" stroke-width="${f(size * 0.03)}"/>`;
  }
  return `<g stroke="${g(t)}" stroke-linecap="round" fill="none">${parts.join("")}${roots}</g>`;
}

/** A leaf shape (pointed ellipse) at (x, y), pointing at angle `a` (radians). */
export function leaf(x, y, len, a, wdt = 0.22) {
  const dx = Math.cos(a) * len;
  const dy = Math.sin(a) * len;
  const nx = -Math.sin(a) * len * wdt;
  const ny = Math.cos(a) * len * wdt;
  return `M${f(x)} ${f(y)}Q${f(x + dx / 2 + nx)} ${f(y + dy / 2 + ny)} ${f(x + dx)} ${f(y + dy)}Q${f(x + dx / 2 - nx)} ${f(y + dy / 2 - ny)} ${f(x)} ${f(y)}Z`;
}

/** A leafy tree: a forked trunk and an uneven crown of many small clumps. */
export function leafyTree(x, y, size, { t = 0.06, seed = 21, crown = 1 } = {}) {
  const r = rng(seed);
  let out = tree(x, y, size * 0.8, { t, seed, depth: 4, spread: 0.7, trunk: 0.09 });
  const cx = x;
  const cy = y - size * 0.68;
  let leaves = "";
  for (let i = 0; i < 420 * crown; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r());
    const px = cx + Math.cos(a) * d * size * 0.42;
    const py = cy + Math.sin(a) * d * size * 0.27;
    if (d < 0.75) out += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(size * (0.03 + r() * 0.03))}" fill="${g(t)}"/>`;
    leaves += leaf(px, py, size * (0.03 + r() * 0.03), r() * Math.PI * 2, 0.35);
  }
  out += `<path d="${leaves}" fill="${g(t)}"/>`;
  return out;
}

/** A clump of bamboo: thin jointed canes with sprays of narrow leaves. */
export function bamboo(x, y, h, { t = 0.06, seed = 31, canes = 7 } = {}) {
  const r = rng(seed);
  let canesOut = "";
  let leaves = "";
  for (let i = 0; i < canes; i++) {
    const bx = x + (i - canes / 2) * h * 0.03 + (r() - 0.5) * h * 0.03;
    const top = y - h * (0.75 + r() * 0.25);
    const lean = (r() - 0.5) * h * 0.3;
    canesOut += `<path d="M${f(bx)} ${y}Q${f(bx + lean * 0.15)} ${f((y + top) / 2)} ${f(bx + lean)} ${f(top)}" stroke-width="${f(h * 0.011)}"/>`;
    for (let j = 1; j < 6; j++) {
      const p = j / 6;
      const jx = bx + lean * p * p;
      const jy = y + (top - y) * p;
      canesOut += `<path d="M${f(jx - h * 0.008)} ${f(jy)}h${f(h * 0.016)}" stroke-width="${f(h * 0.006)}"/>`;
    }
    for (let k2 = 0; k2 < 6; k2++) {
      const p = 0.5 + r() * 0.5;
      const lx = bx + lean * p * p;
      const ly = y + (top - y) * p;
      const base = r() < 0.5 ? Math.PI * (0.05 + r() * 0.2) : Math.PI * (0.75 + r() * 0.2);
      for (let m = 0; m < 4; m++) leaves += leaf(lx, ly, h * (0.06 + r() * 0.04), base + (m - 1.5) * 0.28, 0.16);
    }
  }
  return `<g stroke="${g(t)}" fill="none" stroke-linecap="round">${canesOut}</g><path d="${leaves}" fill="${g(t)}"/>`;
}

/** Tall grass or reeds along a bank. */
export function reeds(x0, x1, y, h, { t = 0.12, seed = 41, count = 60 } = {}) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const x = x0 + r() * (x1 - x0);
    const hh = h * (0.4 + r() * 0.6);
    d += `M${f(x)} ${y}q${f((r() - 0.5) * 20)} ${f(-hh / 2)} ${f((r() - 0.3) * 30)} ${f(-hh)}`;
  }
  return `<path d="${d}" stroke="${g(t)}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
}

// ---------- Buildings ----------

/** A rectangle helper. */
export const rect = (x, y, w, h, t, extra = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${g(t)}" ${extra}/>`;

/** A window: dark, or lit with a glow. */
export function windowPane(x, y, w, h, { lit = false, t = 0.05, bars = true } = {}) {
  if (!lit) return rect(x, y, w, h, t);
  return `${light(x + w / 2, y + h / 2, w * 2.4, h * 1.8, 0.45)}${rect(x, y, w, h, 0.93)}${
    bars ? `<path d="M${f(x + w / 2)} ${y}v${h}M${x} ${f(y + h / 2)}h${w}" stroke="${g(0.25)}" stroke-width="${f(w * 0.06)}"/>` : ""
  }`;
}

/** A European house with a gable roof and a chimney. `lit` lists window indexes with light. */
export function house(x, y, w, h, { t = 0.1, lit = [], chimney = true, door = true } = {}) {
  const roof = h * 0.55;
  let out = `<path d="M${f(x - w * 0.04)} ${y}L${f(x + w / 2)} ${f(y - roof)}L${f(x + w * 1.04)} ${y}Z" fill="${g(t)}"/>`;
  if (chimney) out += rect(x + w * 0.7, y - roof * 0.85, w * 0.09, roof * 0.6, t);
  out += rect(x, y, w, h, t);
  const ww = w * 0.16;
  const wh = h * 0.24;
  const spots = [
    [x + w * 0.16, y + h * 0.18],
    [x + w * 0.68, y + h * 0.18],
    [x + w * 0.16, y + h * 0.58],
    [x + w * 0.68, y + h * 0.58],
  ];
  spots.forEach(([wx, wy], i) => {
    if (door && i === 3) return;
    out += windowPane(wx, wy, ww, wh, { lit: lit.includes(i), t: t * 0.6 });
  });
  if (door) out += rect(x + w * 0.7, y + h * 0.52, w * 0.14, h * 0.48, t * 0.4);
  return out;
}

/** A Vietnamese house or temple roof: curved, with upturned ends. */
export function vnRoof(x, y, w, h, { t = 0.1, curl = 0.18 } = {}) {
  const c = w * curl;
  return `<path d="M${f(x - c)} ${f(y - h * 0.35)}Q${f(x + w * 0.02)} ${f(y + h * 0.05)} ${f(x + w * 0.12)} ${y}L${f(x + w * 0.88)} ${y}Q${f(x + w * 0.98)} ${f(y + h * 0.05)} ${f(x + w + c)} ${f(y - h * 0.35)}Q${f(x + w * 0.9)} ${f(y - h * 0.25)} ${f(x + w * 0.82)} ${f(y - h)}L${f(x + w * 0.18)} ${f(y - h)}Q${f(x + w * 0.1)} ${f(y - h * 0.25)} ${f(x - c)} ${f(y - h * 0.35)}Z" fill="${g(t)}"/>`;
}

/** A Vietnamese house or temple: roof, posts and dark doorway. */
export function vnHouse(x, y, w, h, { t = 0.1, tiers = 1, lit = false } = {}) {
  let out = "";
  const body = h * 0.45;
  out += rect(x + w * 0.08, y - body, w * 0.84, body, t);
  out += lit ? `${light(x + w / 2, y - body * 0.45, w * 0.4, body * 0.6, 0.6)}${rect(x + w * 0.4, y - body * 0.85, w * 0.2, body * 0.85, 0.9)}` : rect(x + w * 0.4, y - body * 0.85, w * 0.2, body * 0.85, t * 0.4);
  out += vnRoof(x, y - body, w, h * 0.3, { t });
  if (tiers > 1) out += vnRoof(x + w * 0.2, y - body - h * 0.38, w * 0.6, h * 0.22, { t });
  return out;
}

/** A village gate (cổng làng): a gate house with an arch. */
export function vnGate(x, y, w, h, { t = 0.1 } = {}) {
  const wall = h * 0.62;
  return `${rect(x, y - wall, w, wall, t)}<path d="M${f(x + w * 0.32)} ${y}V${f(y - wall * 0.55)}A${f(w * 0.18)} ${f(w * 0.18)} 0 0 1 ${f(x + w * 0.68)} ${f(y - wall * 0.55)}V${y}Z" fill="${g(0.85)}"/>${vnRoof(x - w * 0.02, y - wall, w * 1.04, h * 0.38, { t })}`;
}

// ---------- People (small, from afar, no faces) ----------

/**
 * A standing figure seen from behind, as a silhouette (no face).
 * `dress`: "robe" (long), "trousers", "ao" (long Vietnamese dress), "suit".
 * `hat`: "non" (conical), "top", "cap", "helmet", "bun", "none".
 * `arms`: "down", "out" (held out), "up" (one arm raised).
 */
export function person(x, y, h, { t = 0.06, dress = "robe", hat = "none", arms = "down", walk = false } = {}) {
  const X = (v) => f(x + v * h);
  const Y = (v) => f(y - v * h);
  const P = (dx, dy) => `${X(dx)} ${Y(dy)}`;
  let d = "";
  const head = `<ellipse cx="${X(0)}" cy="${Y(0.93)}" rx="${f(0.055 * h)}" ry="${f(0.066 * h)}"/>`;
  d += `M${P(-0.028, 0.88)}L${P(-0.03, 0.83)}L${P(0.03, 0.83)}L${P(0.028, 0.88)}Z`;
  const waist = dress === "ao" ? 0.56 : 0.52;
  const hem = dress === "suit" ? 0.36 : dress === "trousers" ? 0.46 : null;
  d += `M${P(-0.03, 0.845)}C${P(-0.09, 0.84)} ${P(-0.125, 0.83)} ${P(-0.128, 0.79)}L${P(-0.098, waist)}`;
  if (dress === "robe") d += `C${P(-0.12, 0.35)} ${P(-0.15, 0.15)} ${P(-0.17, 0.01)}L${P(0.17, 0.01)}C${P(0.15, 0.15)} ${P(0.12, 0.35)} ${P(0.098, waist)}`;
  else if (dress === "ao") d += `C${P(-0.11, 0.4)} ${P(-0.12, 0.25)} ${P(-0.115, 0.12)}L${P(-0.02, 0.12)}L${P(0, 0.4)}L${P(0.02, 0.12)}L${P(0.115, 0.12)}C${P(0.12, 0.25)} ${P(0.11, 0.4)} ${P(0.098, waist)}`;
  else d += `L${P(-0.105, hem)}L${P(0.105, hem)}L${P(0.098, waist)}`;
  d += `L${P(0.128, 0.79)}C${P(0.125, 0.83)} ${P(0.09, 0.84)} ${P(0.03, 0.845)}Z`;
  if (dress === "suit" || dress === "trousers" || dress === "ao") {
    const top = dress === "ao" ? 0.14 : hem + 0.02;
    const s = walk ? 0.05 : 0.012;
    d += `M${P(-0.085, top)}L${P(-0.075 - s, 0.02)}Q${P(-0.08 - s, 0)} ${P(-0.03 - s, 0)}L${P(-0.022 - s, 0.02)}L${P(-0.008, top)}Z`;
    d += `M${P(0.008, top)}L${P(0.022 + s, 0.02)}Q${P(0.03 + s, 0)} ${P(0.08 + s, 0)}L${P(0.075 + s, 0.02)}L${P(0.085, top)}Z`;
  }
  const arm = (side, tip, mid) => {
    const sx = side * 0.125;
    return `M${P(sx, 0.8)}Q${P(mid[0] * side, mid[1])} ${P(tip[0] * side, tip[1])}L${P((tip[0] - 0.035) * side, tip[1] - 0.01)}Q${P((mid[0] - 0.04) * side, mid[1])} ${P(side * 0.09, 0.74)}Z`;
  };
  if (arms === "down") d += arm(-1, [0.15, 0.45], [0.16, 0.64]) + arm(1, [0.15, 0.45], [0.16, 0.64]);
  if (arms === "out") d += arm(-1, [0.42, 0.7], [0.25, 0.74]) + arm(1, [0.42, 0.7], [0.25, 0.74]);
  if (arms === "up") d += arm(-1, [0.15, 0.45], [0.16, 0.64]) + arm(1, [0.2, 1.12], [0.2, 0.95]);
  let hatSvg = "";
  if (hat === "non") hatSvg = `<path d="M${P(-0.15, 0.94)}Q${P(0, 0.93)} ${P(0.15, 0.94)}L${P(0, 1.06)}Z"/>`;
  if (hat === "top") hatSvg = `<path d="M${P(-0.09, 0.975)}h${f(0.18 * h)}v${f(0.015 * h)}h${f(-0.18 * h)}ZM${P(-0.05, 0.99)}h${f(0.1 * h)}l${f(0.005 * h)} ${f(-0.1 * h)}h${f(-0.11 * h)}Z"/>`;
  if (hat === "cap") hatSvg = `<path d="M${P(-0.06, 0.95)}Q${P(-0.06, 1.02)} ${P(0, 1.02)}Q${P(0.06, 1.02)} ${P(0.065, 0.96)}L${P(0.11, 0.955)}L${P(0.065, 0.94)}Z"/>`;
  if (hat === "helmet") hatSvg = `<path d="M${P(-0.075, 0.9)}Q${P(-0.08, 1.03)} ${P(0, 1.04)}Q${P(0.08, 1.03)} ${P(0.075, 0.9)}ZM${P(-0.006, 1.03)}L${P(0, 1.13)}L${P(0.006, 1.03)}Z"/>`;
  if (hat === "bun") hatSvg = `<circle cx="${X(0)}" cy="${Y(1.0)}" r="${f(0.032 * h)}"/>`;
  return `<g fill="${g(t)}"><path d="${d}"/>${head}${hatSvg}</g>`;
}

/** A child: a smaller, rounder person. */
export const child = (x, y, h, opts = {}) => person(x, y, h, { dress: "trousers", ...opts });

/** A horse with a rider, galloping (small, from afar). */
export function rider(x, y, h, { t = 0.06, dir = 1 } = {}) {
  const s = h / 100;
  const X = (v) => f(x + v * s * dir);
  const Y = (v) => f(y + v * s);
  return `<g fill="${g(t)}"><path d="M${X(-55)} ${Y(-55)}Q${X(-30)} ${Y(-70)} ${X(20)} ${Y(-62)}L${X(40)} ${Y(-80)}L${X(58)} ${Y(-82)}L${X(64)} ${Y(-72)}L${X(48)} ${Y(-62)}L${X(38)} ${Y(-40)}L${X(62)} ${Y(-18)}L${X(56)} ${Y(-12)}L${X(28)} ${Y(-30)}L${X(-20)} ${Y(-32)}L${X(-50)} ${Y(-8)}L${X(-60)} ${Y(-14)}L${X(-42)} ${Y(-38)}Q${X(-62)} ${Y(-42)} ${X(-78)} ${Y(-30)}Q${X(-70)} ${Y(-50)} ${X(-55)} ${Y(-55)}Z"/><path d="M${X(-12)} ${Y(-60)}L${X(-6)} ${Y(-98)}L${X(8)} ${Y(-98)}L${X(10)} ${Y(-60)}Z"/><circle cx="${X(1)}" cy="${Y(-106)}" r="${f(8 * s)}"/></g>`;
}

// ---------- Boats and ships ----------

/** A small wooden boat (sampan) with an optional shelter. */
export function boat(x, y, w, { t = 0.08, shelter = true } = {}) {
  let out = `<path d="M${f(x - w / 2)} ${f(y - w * 0.08)}Q${f(x)} ${f(y + w * 0.12)} ${f(x + w / 2)} ${f(y - w * 0.1)}L${f(x + w * 0.42)} ${f(y - w * 0.02)}Q${f(x)} ${f(y + w * 0.05)} ${f(x - w * 0.44)} ${f(y - w * 0.01)}Z" fill="${g(t)}"/>`;
  if (shelter) out += `<path d="M${f(x - w * 0.18)} ${f(y - w * 0.02)}Q${f(x)} ${f(y - w * 0.26)} ${f(x + w * 0.18)} ${f(y - w * 0.02)}Z" fill="${g(t)}"/>`;
  return out;
}

/** A 19th-century steamship: hull, two funnels, masts. */
export function steamship(x, y, w, { t = 0.08, smoke = true } = {}) {
  const h = w * 0.12;
  let out = `<path d="M${f(x)} ${f(y - h)}L${f(x + w)} ${f(y - h)}L${f(x + w * 0.94)} ${y}L${f(x + w * 0.05)} ${y}Z" fill="${g(t)}"/>`;
  out += rect(x + w * 0.2, y - h * 1.6, w * 0.55, h * 0.62, t);
  for (const fx of [0.36, 0.55]) out += rect(x + w * fx, y - h * 3.4, w * 0.05, h * 1.9, t);
  out += `<path d="M${f(x + w * 0.12)} ${f(y - h)}V${f(y - h * 5.2)}M${f(x + w * 0.85)} ${f(y - h)}V${f(y - h * 4.6)}M${f(x + w * 0.12)} ${f(y - h * 5)}L${f(x)} ${f(y - h * 1.1)}M${f(x + w * 0.85)} ${f(y - h * 4.4)}L${f(x + w)} ${f(y - h * 1.1)}" stroke="${g(t)}" stroke-width="${f(w * 0.006)}"/>`;
  for (let i = 0; i < 10; i++) out += `<circle cx="${f(x + w * (0.1 + i * 0.085))}" cy="${f(y - h * 0.55)}" r="${f(w * 0.006)}" fill="${g(0.85)}"/>`;
  if (smoke) out += `<ellipse cx="${f(x + w * 0.3)}" cy="${f(y - h * 4.6)}" rx="${f(w * 0.14)}" ry="${f(h * 0.9)}" fill="${g(0.45)}" opacity="0.5" filter="url(#soft)"/><ellipse cx="${f(x + w * 0.12)}" cy="${f(y - h * 5.3)}" rx="${f(w * 0.18)}" ry="${f(h)}" fill="${g(0.5)}" opacity="0.4" filter="url(#soft)"/>`;
  return out;
}

// ---------- Objects ----------

/** A candle on a holder; lit, or just blown out with a thread of smoke. */
export function candle(x, y, h, { t = 0.1, lit = true, smoke = false, wax = 0.86 } = {}) {
  const w = h * 0.16;
  let out = "";
  if (lit) out += light(x, y - h - h * 0.1, h * 1.4, h * 1.4, 0.7);
  out += `<ellipse cx="${x}" cy="${y}" rx="${f(w * 2.2)}" ry="${f(w * 0.5)}" fill="${g(t)}"/>`;
  out += `<path d="M${f(x - w * 0.5)} ${y}V${f(y - h * 0.08)}h${f(w)}V${y}Z" fill="${g(t)}"/>`;
  out += rect(x - w / 2, y - h, w, h * 0.93, wax, `rx="${f(w * 0.15)}"`);
  out += `<path d="M${f(x - w / 2)} ${f(y - h)}h${f(w * 0.25)}v${f(h * 0.25)}q${f(-w * 0.1)} ${f(h * 0.05)} ${f(-w * 0.25)} 0Z" fill="${g(wax - 0.12)}"/>`;
  out += `<path d="M${x} ${f(y - h)}v${f(-h * 0.06)}" stroke="${g(0.05)}" stroke-width="${f(w * 0.12)}"/>`;
  if (lit) out += `<path d="M${x} ${f(y - h * 1.32)}Q${f(x + w * 0.45)} ${f(y - h * 1.12)} ${x} ${f(y - h * 1.05)}Q${f(x - w * 0.45)} ${f(y - h * 1.12)} ${x} ${f(y - h * 1.32)}Z" fill="${g(1)}"/>`;
  if (smoke) out += `<path d="M${x} ${f(y - h * 1.06)}C${f(x - w)} ${f(y - h * 1.4)} ${f(x + w * 1.4)} ${f(y - h * 1.6)} ${f(x + w * 0.2)} ${f(y - h * 2)}S${f(x - w * 1.2)} ${f(y - h * 2.5)} ${f(x + w * 0.4)} ${f(y - h * 2.9)}" stroke="${g(0.55)}" stroke-width="${f(w * 0.12)}" fill="none" opacity="0.8"/>`;
  return out;
}

/** A Vietnamese oil lamp (đèn dầu) with a flame and glow. */
export function oilLamp(x, y, h, { t = 0.08, lit = true } = {}) {
  const w = h * 0.5;
  let out = lit ? light(x, y - h * 0.9, h * 2.6, h * 2.4, 0.75) : "";
  out += `<path d="M${f(x - w * 0.5)} ${y}h${w}l${f(-w * 0.12)} ${f(-h * 0.08)}h${f(-w * 0.76)}Z" fill="${g(t)}"/>`;
  out += rect(x - w * 0.08, y - h * 0.45, w * 0.16, h * 0.38, t);
  out += `<ellipse cx="${x}" cy="${f(y - h * 0.55)}" rx="${f(w * 0.45)}" ry="${f(h * 0.14)}" fill="${g(t)}"/>`;
  out += `<path d="M${f(x - w * 0.2)} ${f(y - h * 0.66)}Q${f(x - w * 0.28)} ${f(y - h * 0.95)} ${f(x - w * 0.12)} ${f(y - h * 1.05)}h${f(w * 0.24)}Q${f(x + w * 0.28)} ${f(y - h * 0.95)} ${f(x + w * 0.2)} ${f(y - h * 0.66)}Z" fill="${g(0.75)}" opacity="0.9"/>`;
  if (lit) out += `<path d="M${x} ${f(y - h * 1.32)}Q${f(x + w * 0.15)} ${f(y - h * 1.15)} ${x} ${f(y - h * 1.06)}Q${f(x - w * 0.15)} ${f(y - h * 1.15)} ${x} ${f(y - h * 1.32)}Z" fill="${g(1)}"/>`;
  return out;
}

/** A hanging paper lantern. */
export function lantern(x, y, h, { t = 0.12, lit = true } = {}) {
  const w = h * 0.7;
  return `${lit ? light(x, y, h * 1.6, h * 1.6, 0.55) : ""}<path d="M${x} ${f(y - h)}V${f(y - h * 0.5)}" stroke="${g(t)}" stroke-width="3"/><ellipse cx="${x}" cy="${y}" rx="${f(w / 2)}" ry="${f(h / 2)}" fill="${g(lit ? 0.75 : t)}"/><rect x="${f(x - w * 0.2)}" y="${f(y - h * 0.56)}" width="${f(w * 0.4)}" height="${f(h * 0.1)}" fill="${g(t)}"/><rect x="${f(x - w * 0.2)}" y="${f(y + h * 0.46)}" width="${f(w * 0.4)}" height="${f(h * 0.1)}" fill="${g(t)}"/><path d="M${x} ${f(y - h * 0.5)}V${f(y + h * 0.5)}M${f(x - w * 0.3)} ${f(y - h * 0.4)}Q${f(x - w * 0.45)} ${y} ${f(x - w * 0.3)} ${f(y + h * 0.4)}M${f(x + w * 0.3)} ${f(y - h * 0.4)}Q${f(x + w * 0.45)} ${y} ${f(x + w * 0.3)} ${f(y + h * 0.4)}" stroke="${g(t + 0.15)}" stroke-width="2" fill="none"/>`;
}

/** A plank door with an iron handle; `open` (0–1) swings it inward to show darkness. */
export function door(x, y, w, h, { t = 0.18, open = 0, arch = false, behind = 0.02, frame = 0.08 } = {}) {
  const top = arch ? `A${f(w / 2)} ${f(w / 2)} 0 0 1 ${f(x + w)} ${f(y + w / 2)}` : `L${f(x + w)} ${y}`;
  const shape = arch ? `M${x} ${f(y + h)}V${f(y + w / 2)}${top}V${f(y + h)}Z` : `M${x} ${f(y + h)}V${y}${top}V${f(y + h)}Z`;
  let out = `<path d="${shape}" fill="${g(behind)}" stroke="${g(frame)}" stroke-width="${f(w * 0.08)}"/>`;
  const leaf = w * (1 - open * 0.75);
  out += `<g><clipPath id="dc${Math.round(x)}${Math.round(y)}"><path d="${shape}"/></clipPath><g clip-path="url(#dc${Math.round(x)}${Math.round(y)})">${rect(x, y - w, leaf, h + w, t)}`;
  for (let i = 1; i < 4; i++) out += `<path d="M${f(x + (leaf * i) / 4)} ${f(y - w)}V${f(y + h)}" stroke="${g(t - 0.08)}" stroke-width="${f(w * 0.02)}"/>`;
  out += `</g></g>`;
  if (open < 0.6) out += `<circle cx="${f(x + leaf * 0.85)}" cy="${f(y + h * 0.55)}" r="${f(w * 0.035)}" fill="${g(0.05)}"/>`;
  return out;
}

/** A round ship window (porthole), open or closed, with what is outside. */
export function porthole(x, y, r, { open = false, outside = 0.35, t = 0.12 } = {}) {
  let out = `<circle cx="${x}" cy="${y}" r="${f(r * 1.25)}" fill="${g(t + 0.15)}"/><circle cx="${x}" cy="${y}" r="${f(r * 1.25)}" fill="none" stroke="${g(t)}" stroke-width="${f(r * 0.1)}"/>`;
  out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${g(outside)}"/>`;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    out += `<circle cx="${f(x + Math.cos(a) * r * 1.12)}" cy="${f(y + Math.sin(a) * r * 1.12)}" r="${f(r * 0.045)}" fill="${g(0.05)}"/>`;
  }
  if (open) {
    out += `<ellipse cx="${f(x - r * 1.55)}" cy="${y}" rx="${f(r * 0.35)}" ry="${f(r * 1.05)}" fill="${g(0.55)}" stroke="${g(t)}" stroke-width="${f(r * 0.09)}"/>`;
  } else {
    out += `<circle cx="${x}" cy="${y}" r="${r}" fill="${g(0.7)}" opacity="0.35"/><path d="M${f(x - r * 0.5)} ${f(y - r * 0.6)}l${f(r * 0.4)} ${f(-r * 0.15)}" stroke="#fff" stroke-width="${f(r * 0.06)}" opacity="0.6"/>`;
  }
  return out;
}

/** A coffin seen at an angle. */
export function coffin(x, y, w, { t = 0.12, lid = 0.2 } = {}) {
  const h = w * 0.28;
  return `<path d="M${f(x)} ${f(y)}L${f(x + w * 0.08)} ${f(y - h * 0.6)}L${f(x + w)} ${f(y - h * 0.75)}L${f(x + w * 0.94)} ${f(y - h * 0.1)}Z" fill="${g(lid)}"/><path d="M${f(x)} ${f(y)}L${f(x + w * 0.94)} ${f(y - h * 0.1)}L${f(x + w * 0.94)} ${f(y + h * 0.45)}L${f(x + w * 0.02)} ${f(y + h * 0.6)}Z" fill="${g(t)}"/><path d="M${f(x + w * 0.94)} ${f(y - h * 0.1)}L${f(x + w)} ${f(y - h * 0.75)}L${f(x + w)} ${f(y - h * 0.2)}L${f(x + w * 0.94)} ${f(y + h * 0.45)}Z" fill="${g(t * 0.6)}"/>`;
}

/** An old iron key, at angle `rot` degrees. */
export function key(x, y, len, { t = 0.12, rot = 0 } = {}) {
  const r = len * 0.16;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})" fill="${g(t)}"><circle cx="0" cy="0" r="${f(r)}"/><circle cx="0" cy="0" r="${f(r * 0.55)}" fill="${g(0.88)}" fill-opacity="0"/><path d="M${f(r * 0.8)} ${f(-len * 0.03)}h${f(len * 0.82)}v${f(len * 0.06)}h${f(-len * 0.82)}Z"/><path d="M${f(len * 0.78)} ${f(len * 0.03)}v${f(len * 0.14)}h${f(len * 0.07)}v${f(-len * 0.07)}h${f(len * 0.05)}v${f(len * 0.07)}h${f(len * 0.06)}v${f(-len * 0.14)}Z"/><circle cx="0" cy="0" r="${f(r * 0.5)}" fill="${g(0.85)}"/></g>`;
}

/** A table top seen from the front, with a dark front edge. */
export const table = ([w], y, { t = 0.3, edge = 0.12 } = {}) =>
  `<rect x="-10" y="${y}" width="${w + 20}" height="2000" fill="${g(t)}"/><rect x="-10" y="${y}" width="${w + 20}" height="14" fill="${g(edge)}" opacity="0.6"/>`;

/** Wood grain lines on a surface between y0 and y1. */
export function grain([w], y0, y1, { t = 0.2, count = 18, seed = 9, opacity = 0.35 } = {}) {
  const r = rng(seed);
  let d = "";
  for (let i = 0; i < count; i++) {
    const y = y0 + r() * (y1 - y0);
    d += `M-10 ${f(y)}Q${f(w * 0.3)} ${f(y + (r() - 0.5) * 20)} ${f(w * 0.6)} ${f(y + (r() - 0.5) * 10)}T${w + 10} ${f(y + (r() - 0.5) * 16)}`;
  }
  return `<path d="${d}" stroke="${g(t)}" stroke-width="2" fill="none" opacity="${opacity}"/>`;
}

/** Fire: layered flame tongues. */
export function fire(x, y, w, h, { seed = 13, count = 9 } = {}) {
  const r = rng(seed);
  let out = light(x, y - h * 0.4, w * 1.2, h, 0.85);
  for (let i = 0; i < count; i++) {
    const fx = x + (r() - 0.5) * w;
    const fh = h * (0.35 + r() * 0.65);
    const fw = w * (0.1 + r() * 0.12);
    const tone = 0.7 + r() * 0.3;
    out += `<path d="M${f(fx - fw)} ${y}Q${f(fx - fw * 0.8)} ${f(y - fh * 0.5)} ${f(fx + (r() - 0.5) * fw)} ${f(y - fh)}Q${f(fx + fw * 0.9)} ${f(y - fh * 0.45)} ${f(fx + fw)} ${y}Z" fill="${g(tone)}"/>`;
  }
  return out;
}

/** Rising smoke: soft grey plumes. */
export function smoke(x, y, w, h, { t = 0.4, seed = 17, opacity = 0.6 } = {}) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    out += `<ellipse cx="${f(x + (r() - 0.4) * w * k)}" cy="${f(y - h * k)}" rx="${f(w * (0.2 + k * 0.3))}" ry="${f(h * 0.12)}" fill="${g(t)}" opacity="${f(opacity * (1 - k * 0.5))}" filter="url(#soft)"/>`;
  }
  return out;
}

/** Wooden stairs rising to the right into darkness. */
export function stairs(x, y, w, h, steps = 9, { t = 0.25 } = {}) {
  let out = "";
  for (let i = 0; i < steps; i++) {
    const sx = x + (w / steps) * i;
    const sy = y - (h / steps) * (i + 1);
    out += rect(sx, sy, w - (w / steps) * i + 40, h / steps, t + (i / steps) * -0.2);
    out += `<path d="M${f(sx)} ${f(sy)}h${f(w)}" stroke="${g(0.55 - (i / steps) * 0.45)}" stroke-width="3"/>`;
  }
  return out;
}

/** Footprints walking from (x0,y0) to (x1,y1). */
export function footprints(x0, y0, x1, y1, n, size, { t = 0.25, opacity = 0.75 } = {}) {
  let out = "";
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    const s = size * (0.55 + k * 0.45);
    const x = x0 + (x1 - x0) * k + (i % 2 ? s * 0.5 : -s * 0.5);
    const y = y0 + (y1 - y0) * k;
    out += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s * 0.32)}" ry="${f(s * 0.6)}" fill="${g(t)}" opacity="${opacity}"/><ellipse cx="${f(x)}" cy="${f(y - s * 0.95)}" rx="${f(s * 0.26)}" ry="${f(s * 0.3)}" fill="${g(t)}" opacity="${opacity}"/>`;
  }
  return out;
}

/** A letter or envelope lying on a table, with a wax seal. */
export function letter(x, y, w, { t = 0.9, rot = -6, seal = 0.3, lines = true, envelope = false } = {}) {
  const h = w * (envelope ? 0.6 : 0.72);
  let out = `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">${rect(-w / 2 + 8, -h / 2 + 10, w, h, 0.1, 'opacity="0.35" filter="url(#blur4)"')}${rect(-w / 2, -h / 2, w, h, t)}`;
  if (envelope) out += `<path d="M${f(-w / 2)} ${f(-h / 2)}L0 ${f(h * 0.08)}L${f(w / 2)} ${f(-h / 2)}" stroke="${g(t - 0.25)}" stroke-width="3" fill="none"/>`;
  if (lines && !envelope) for (let i = 0; i < 6; i++) out += `<path d="M${f(-w * 0.38)} ${f(-h * 0.32 + i * h * 0.1)}h${f(w * (0.55 + (i % 3) * 0.1))}" stroke="${g(0.35)}" stroke-width="3" opacity="0.6"/>`;
  out += `<circle cx="${envelope ? 0 : f(w * 0.28)}" cy="${envelope ? f(h * 0.08) : f(h * 0.25)}" r="${f(w * 0.07)}" fill="${g(seal)}"/></g>`;
  return out;
}

// ---------- More objects ----------

/** A dried monkey's paw: a small shrunken hand, fingers curled like a claw. Points up before `rot`. */
export function paw(x, y, s, { t = 0.12, rot = 0 } = {}) {
  const P = (u, v) => `${f(u * s)} ${f(v * s)}`;
  const shape = `<path d="M${P(-0.11, 0.95)}L${P(-0.13, 0.42)}Q${P(-0.27, 0.36)} ${P(-0.25, 0.12)}Q${P(-0.22, -0.1)} ${P(0, -0.1)}Q${P(0.22, -0.1)} ${P(0.24, 0.12)}Q${P(0.26, 0.36)} ${P(0.13, 0.42)}L${P(0.11, 0.95)}Z"/>`;
  const fingers = [
    [-0.16, -0.05, -0.32, -0.3, -0.2, -0.36],
    [-0.055, -0.08, -0.1, -0.42, 0.0, -0.4],
    [0.055, -0.08, 0.1, -0.4, 0.04, -0.33],
    [0.16, -0.04, 0.28, -0.27, 0.18, -0.26],
  ];
  let fing = "";
  for (const [x0, y0, x1, y1, x2, y2] of fingers) {
    fing += `<path d="M${P(x0, y0)}Q${P((x0 + x1) / 2 - 0.02, (y0 + y1) / 2)} ${P(x1, y1)}Q${P((x1 + x2) / 2, y1 - 0.06)} ${P(x2, y2)}" stroke-width="${f(s * 0.075)}"/>`;
    fing += `<circle cx="${f(x1 * s)}" cy="${f(y1 * s)}" r="${f(s * 0.046)}" fill="${g(t)}" stroke="none"/>`;
  }
  fing += `<path d="M${P(-0.22, 0.2)}Q${P(-0.42, 0.12)} ${P(-0.42, -0.04)}Q${P(-0.38, -0.1)} ${P(-0.32, -0.04)}" stroke-width="${f(s * 0.07)}"/>`;
  const r = rng(77);
  let lines = "";
  for (let i = 0; i < 36; i++) {
    const u = (r() - 0.5) * 0.4;
    const v = -0.05 + r() * 0.9;
    lines += `M${P(u, v)}q${f((r() - 0.5) * 0.05 * s)} ${f(0.03 * s)} ${f((r() - 0.5) * 0.1 * s)} ${f(0.05 * s)}`;
  }
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><g stroke="${g(t)}" fill="none" stroke-linecap="round">${fing}</g><g fill="${g(t)}">${shape}</g><path d="${lines}" stroke="${g(t + 0.28)}" stroke-width="${f(s * 0.008)}" fill="none" opacity="0.7"/></g>`;
}

/** A gear wheel with teeth and spokes. */
export function gear(x, y, r, { t = 0.1, teeth = 16, hole = 0.25 } = {}) {
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = a0 + (Math.PI / teeth) * 0.9;
    const R = r * 1.12;
    d += `M${f(x + Math.cos(a0) * r)} ${f(y + Math.sin(a0) * r)}L${f(x + Math.cos(a0) * R)} ${f(y + Math.sin(a0) * R)}L${f(x + Math.cos(a1) * R)} ${f(y + Math.sin(a1) * R)}L${f(x + Math.cos(a1) * r)} ${f(y + Math.sin(a1) * r)}Z`;
  }
  let spokes = "";
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    spokes += `M${x} ${y}L${f(x + Math.cos(a) * r * 0.8)} ${f(y + Math.sin(a) * r * 0.8)}`;
  }
  return `<path d="${d}" fill="${g(t)}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.9)}" fill="none" stroke="${g(t)}" stroke-width="${f(r * 0.2)}"/><path d="${spokes}" stroke="${g(t)}" stroke-width="${f(r * 0.1)}"/><circle cx="${x}" cy="${y}" r="${f(r * hole)}" fill="${g(t)}"/>`;
}

/** A picket fence with a gate gap between gx0 and gx1. */
export function fence(x0, x1, y, h, { t = 0.08, gap = null, step = 34 } = {}) {
  let d = "";
  for (let x = x0; x < x1; x += step) {
    if (gap && x > gap[0] && x < gap[1]) continue;
    d += `M${f(x)} ${y}v${f(-h)}l${f(step * 0.2)} ${f(-h * 0.12)}l${f(step * 0.2)} ${f(h * 0.12)}v${f(h)}Z`;
  }
  const rails = [0.3, 0.75].map((k) => `M${x0} ${f(y - h * k)}H${x1}`).join("");
  return `<path d="${d}" fill="${g(t)}"/><path d="${rails}" stroke="${g(t)}" stroke-width="${f(h * 0.06)}"/>`;
}

/** A high-backed armchair, seen from behind at an angle. */
export function armchair(x, y, s, { t = 0.06, rim = 0.45 } = {}) {
  return `<path d="M${f(x + s * 0.32)} ${f(y - s * 0.62)}Q${f(x + s * 0.35)} ${f(y - s * 1.28)} ${f(x - s * 0.1)} ${f(y - s * 1.3)}M${f(x + s * 0.6)} ${f(y - s * 0.45)}Q${f(x + s * 0.6)} ${f(y - s * 0.75)} ${f(x + s * 0.32)} ${f(y - s * 0.6)}" stroke="${g(rim)}" stroke-width="${f(s * 0.03)}" fill="none" opacity="0.7"/><path d="M${f(x - s * 0.45)} ${y}V${f(y - s * 0.55)}Q${f(x - s * 0.5)} ${f(y - s * 1.25)} ${f(x - s * 0.1)} ${f(y - s * 1.3)}Q${f(x + s * 0.35)} ${f(y - s * 1.3)} ${f(x + s * 0.32)} ${f(y - s * 0.6)}Q${f(x + s * 0.6)} ${f(y - s * 0.75)} ${f(x + s * 0.6)} ${f(y - s * 0.45)}V${y}h${f(-s * 0.12)}v${f(-s * 0.15)}H${f(x - s * 0.33)}V${y}Z" fill="${g(t)}"/>`;
}

/** A fireplace with a mantel, a fire in it and a glow on the floor. */
export function fireplace(x, y, w, h, { t = 0.12, lit = true, seed = 5 } = {}) {
  let out = rect(x - w * 0.06, y - h - h * 0.08, w * 1.12, h * 0.08, t);
  out += rect(x, y - h, w * 0.14, h, t) + rect(x + w * 0.86, y - h, w * 0.14, h, t) + rect(x, y - h, w, h * 0.16, t);
  out += rect(x + w * 0.14, y - h * 0.84, w * 0.72, h * 0.84, 0.03);
  if (lit) out += fire(x + w / 2, y - h * 0.04, w * 0.5, h * 0.55, { seed });
  out += rect(x + w * 0.2, y - h * 0.08, w * 0.6, h * 0.04, 0.1);
  return out;
}

/** A few coins in a stack and scattered. */
export function coins(x, y, r, { t = 0.25, n = 6, seed = 4 } = {}) {
  const rr = rng(seed);
  let out = "";
  for (let i = 0; i < n; i++) out += `<ellipse cx="${x}" cy="${f(y - i * r * 0.18)}" rx="${r}" ry="${f(r * 0.35)}" fill="${g(t + (i % 2) * 0.1)}" stroke="${g(0.08)}" stroke-width="2"/>`;
  for (let i = 0; i < 4; i++) {
    const cx = x + (rr() - 0.2) * r * 6;
    const cy = y + r * 0.6 + rr() * r * 0.8;
    out += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${r}" ry="${f(r * 0.38)}" fill="${g(t + 0.1)}" stroke="${g(0.08)}" stroke-width="2"/>`;
  }
  return out;
}

/** A sliding bolt lock on a door. */
export function bolt(x, y, w, { t = 0.08, open = false } = {}) {
  const h = w * 0.22;
  return `${rect(x, y, w * 0.25, h, t)}${rect(x + w * 0.75, y, w * 0.25, h, t)}${rect(open ? x - w * 0.15 : x + w * 0.1, y + h * 0.3, w * 0.8, h * 0.4, t + 0.25)}<circle cx="${f(open ? x + w * 0.25 : x + w * 0.5)}" cy="${f(y - h * 0.2)}" r="${f(h * 0.35)}" fill="${g(t + 0.25)}"/>`;
}

/** A person sitting on the floor or a low bench, seen from behind or the side. */
export function sitter(x, y, h, { t = 0.06, hat = "none", lean = 0 } = {}) {
  const P = (dx, dy) => `${f(x + dx * h + lean * dy * h)} ${f(y - dy * h)}`;
  let d = `M${P(-0.34, 0)}Q${P(-0.36, 0.2)} ${P(-0.18, 0.28)}L${P(-0.2, 0.62)}C${P(-0.2, 0.74)} ${P(-0.12, 0.78)} ${P(-0.04, 0.79)}L${P(-0.04, 0.84)}L${P(0.04, 0.84)}L${P(0.04, 0.79)}C${P(0.12, 0.78)} ${P(0.2, 0.74)} ${P(0.2, 0.62)}L${P(0.18, 0.28)}Q${P(0.36, 0.2)} ${P(0.34, 0)}Z`;
  const head = `<ellipse cx="${f(x + lean * 0.93 * h)}" cy="${f(y - 0.93 * h)}" rx="${f(0.085 * h)}" ry="${f(0.1 * h)}"/>`;
  let hatSvg = "";
  if (hat === "bun") hatSvg = `<circle cx="${f(x + lean * h)}" cy="${f(y - 1.03 * h)}" r="${f(0.05 * h)}"/>`;
  if (hat === "non") hatSvg = `<path d="M${P(-0.22, 0.95)}Q${P(0, 0.94)} ${P(0.22, 0.95)}L${P(0, 1.13)}Z"/>`;
  return `<g fill="${g(t)}"><path d="${d}"/>${head}${hatSvg}</g>`;
}

/** A big soft shadow of a figure on a wall: the drawing passed in, blurred and scaled from (ox, oy). */
export const wallShadow = (inner, ox, oy, scale, { opacity = 0.55, blur = 6 } = {}) =>
  `<g opacity="${opacity}" transform="translate(${f(ox)} ${f(oy)}) scale(${scale}) translate(${f(-ox)} ${f(-oy)})"><g filter="url(#blur4)" style="filter:blur(${blur}px)">${inner}</g></g>`;

/** Shafts of light from above (under water, through a window). */
export function rays(x, y, w, h, { count = 7, seed = 19, opacity = 0.35, spread = 0.6 } = {}) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const cx = x + (r() - 0.5) * w * 0.5;
    const bw = 20 + r() * 50;
    const dx = (r() - 0.5) * w * spread;
    out += `<path d="M${f(cx - bw / 2)} ${y}L${f(cx + bw / 2)} ${y}L${f(cx + dx + bw * 2)} ${f(y + h)}L${f(cx + dx - bw * 2)} ${f(y + h)}Z" fill="#fff" opacity="${f(opacity * (0.4 + r() * 0.6))}" filter="url(#soft)"/>`;
  }
  return out;
}

/** A rounded rock. */
export const rock = (x, y, w, h, t = 0.15) =>
  `<path d="M${f(x - w / 2)} ${y}Q${f(x - w * 0.55)} ${f(y - h * 0.8)} ${f(x - w * 0.1)} ${f(y - h)}Q${f(x + w * 0.45)} ${f(y - h * 1.05)} ${f(x + w * 0.52)} ${f(y - h * 0.3)}L${f(x + w / 2)} ${y}Z" fill="${g(t)}"/><path d="M${f(x - w * 0.3)} ${f(y - h * 0.75)}Q${f(x)} ${f(y - h * 0.95)} ${f(x + w * 0.3)} ${f(y - h * 0.8)}" stroke="${g(t + 0.3)}" stroke-width="4" fill="none" opacity="0.5"/>`;

/** Incense sticks in a small pot, with smoke threads. */
export function incense(x, y, h, { t = 0.08, sticks = 3 } = {}) {
  let out = `<path d="M${f(x - h * 0.18)} ${y}h${f(h * 0.36)}l${f(-h * 0.04)} ${f(-h * 0.22)}h${f(-h * 0.28)}Z" fill="${g(t)}"/>`;
  for (let i = 0; i < sticks; i++) {
    const dx = (i - (sticks - 1) / 2) * h * 0.08;
    out += `<path d="M${f(x + dx)} ${f(y - h * 0.2)}L${f(x + dx * 1.6)} ${f(y - h)}" stroke="${g(t)}" stroke-width="${f(h * 0.02)}"/><circle cx="${f(x + dx * 1.6)}" cy="${f(y - h)}" r="${f(h * 0.018)}" fill="${g(0.95)}"/>`;
    out += `<path d="M${f(x + dx * 1.6)} ${f(y - h)}c${f(-h * 0.1)} ${f(-h * 0.2)} ${f(h * 0.12)} ${f(-h * 0.3)} ${f(h * 0.02)} ${f(-h * 0.55)}s${f(h * 0.1)} ${f(-h * 0.3)} ${f(-h * 0.04)} ${f(-h * 0.5)}" stroke="${g(0.6)}" stroke-width="${f(h * 0.012)}" fill="none" opacity="0.7"/>`;
  }
  return out;
}

/** A long sword, at angle `rot` degrees (0 = pointing up). */
export function sword(x, y, len, { t = 0.08, rot = 0 } = {}) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})" fill="${g(t)}"><path d="M${f(-len * 0.02)} 0V${f(-len * 0.78)}L0 ${f(-len)}L${f(len * 0.02)} ${f(-len * 0.78)}V0Z" fill="${g(0.6)}" stroke="${g(t)}" stroke-width="3"/><rect x="${f(-len * 0.09)}" y="0" width="${f(len * 0.18)}" height="${f(len * 0.025)}"/><rect x="${f(-len * 0.017)}" y="${f(len * 0.02)}" width="${f(len * 0.034)}" height="${f(len * 0.16)}"/><circle cx="0" cy="${f(len * 0.19)}" r="${f(len * 0.028)}"/></g>`;
}

/** A pennant flag on a pole. */
export const flag = (x, y, h, { t = 0.1, dir = 1, wave = 0 } = {}) =>
  `<path d="M${x} ${y}V${f(y - h)}" stroke="${g(t)}" stroke-width="${f(h * 0.025)}"/><path d="M${x} ${f(y - h)}q${f(dir * h * 0.25)} ${f(h * (0.05 + wave))} ${f(dir * h * 0.45)} ${f(h * 0.13)}q${f(-dir * h * 0.2)} ${f(h * 0.06)} ${f(-dir * h * 0.45)} ${f(h * 0.15)}Z" fill="${g(t)}"/>`;
