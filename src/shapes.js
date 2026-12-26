// The illustrations. Every picture is the same nine shapes, and every shape has
// the same number of points, so any picture can melt into any other.
//
//   s(x, y, w, h, radius, rotation)   a rounded rectangle, centred on x, y
//                                     radius: one number, or [tl, tr, br, bl]
//   play(x, y, size), heart(x, y, size)
// The canvas is 540 x 540. Shapes are drawn in the order of `parts`.

const STEPS = 14; // points per corner

export const parts = ['back', 'under', 'main', 'panel', 'mark', 'line', 'line', 'line', 'dot'];

const s = (x, y, w, h, radius = 0, turn = 0) => {
  const r = [radius].flat(), a = turn * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), out = [];
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy], i) => {
    const q = Math.min(r[i] ?? r[0], w / 2, h / 2), cx = sx * (w / 2 - q), cy = sy * (h / 2 - q);
    for (let k = 0; k < STEPS; k++) {
      const t = Math.PI * (1 + i / 2 + k / (STEPS - 1) / 2), u = cx + q * Math.cos(t), v = cy + q * Math.sin(t);
      out.push([x + u * c - v * n, y + u * n + v * c]);
    }
  });
  return out;
};
const dot = (x, y, d) => s(x, y, d, d, d / 2);

// Walk any outline and drop the same number of points along it.
const trace = path => {
  const total = STEPS * 4, len = path.map((p, i) => Math.hypot(p[0] - path[(i + 1) % path.length][0], p[1] - path[(i + 1) % path.length][1]));
  const step = len.reduce((a, b) => a + b) / total, out = [];
  for (let k = 0, i = 0, past = 0; k < total; k++) {
    while (past + len[i] < k * step && i < path.length - 1) past += len[i++];
    const a = path[i], b = path[(i + 1) % path.length], t = len[i] ? Math.min(1, (k * step - past) / len[i]) : 0;
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return out;
};
const heart = (x, y, size) => trace(Array.from({ length: 160 }, (_, i) => {
  const t = Math.PI * 2 * i / 160 - Math.PI / 2;
  return [x + 16 * Math.sin(t) ** 3 * size / 33, y - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2) * size / 33];
}));
const play = (x, y, size) => {
  const r = size * .1, h = size * .5, w = size * .46, path = [];
  for (const [cx, cy, from] of [[-w * .75 + r, -h + r * 1.7, 180], [w * 1.15 - r * 2, 0, 300], [-w * .75 + r, h - r * 1.7, 60]])
    for (let k = 0; k <= 12; k++) { const t = (from + k * 10) * Math.PI / 180; path.push([x + cx + r * Math.cos(t), y + cy + r * Math.sin(t)]); }
  return trace(path);
};

export const poses = {
  // Letterhead, business card and seal
  brand: [
    s(215, 250, 300, 410, 10), s(330, 345, 340, 206, 14), s(330, 345, 340, 206, 14),
    dot(234, 345, 92), dot(234, 345, 44),
    s(372, 322, 150, 14, 7), s(350, 350, 106, 10, 5), s(334, 372, 74, 10, 5),
    dot(116, 102, 44),
  ],
  // Bottle and carton
  packaging: [
    s(182, 318, 230, 336, 8), s(322, 164, 74, 96, 8), s(322, 340, 210, 292, [72, 72, 20, 20]),
    s(322, 366, 210, 136, 0), dot(322, 346, 58),
    s(322, 398, 116, 11, 5.5), s(322, 418, 72, 9, 4.5), s(322, 458, 44, 9, 4.5),
    s(322, 98, 94, 58, 12),
  ],
  // A post, with the next one behind it
  social: [
    s(350, 262, 270, 344, 22, 7), s(250, 276, 300, 400, 24), s(250, 276, 300, 400, 24),
    s(250, 268, 264, 262, 14), heart(250, 268, 124),
    s(236, 112, 100, 13, 6.5), s(208, 426, 180, 13, 6.5), s(174, 450, 112, 10, 5),
    dot(145, 112, 42),
  ],
  // Poster
  print: [
    s(330, 272, 300, 420, 6, 7), s(244, 274, 306, 424, 6), s(244, 274, 306, 424, 6),
    s(244, 236, 220, 260, [110, 110, 0, 0]), dot(244, 214, 96),
    s(214, 402, 160, 22, 4), s(189, 434, 110, 10, 5), s(324, 434, 60, 10, 5),
    dot(341, 402, 27),
  ],
  // Browser and phone
  uiux: [
    s(232, 236, 416, 310, 18), s(164, 206, 220, 160, 12), s(398, 316, 184, 372, 32),
    s(398, 242, 152, 188, 20), dot(398, 230, 64),
    s(382, 368, 118, 14, 7), s(368, 396, 90, 11, 5.5), s(398, 456, 60, 8, 4),
    s(106, 332, 104, 38, 19),
  ],
  // Player and timeline
  motion: [
    s(270, 428, 440, 88, 18), s(270, 222, 440, 270, 20), s(270, 222, 440, 270, 20),
    dot(270, 212, 136), play(272, 212, 66),
    s(270, 326, 384, 9, 4.5), dot(330, 428, 20), dot(424, 428, 20),
    dot(156, 428, 36),
  ],
};

export const points = shape => shape.map(([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`).join(' ');

export const pieces = name => poses[name].map((q, i) => `<polygon class="${parts[i]}" points="${points(q)}"/>`).join('');

export const figure = name => `<svg class="fig" viewBox="0 0 540 540" aria-hidden="true">${pieces(name)}</svg>`;

// One set of fills for the whole page.
export const fills = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="ivory" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffdf9"/><stop offset="1" stop-color="#e9ddd0"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#efd9b6"/><stop offset="1" stop-color="#c39a66"/></linearGradient></defs></svg>`;
