// The illustrations. Every scene is the same list of shapes, and every shape has
// the same number of points, so any scene can melt into any other. The logo sits
// in the same slots each time, so it travels from one object to the next.
//
// Canvas: 600 x 600. Light comes from the top left. A fill is one colour, or two
// for a gradient across the shape.

export const LOGO_AT = 88; // the logo's first slot: BACK + FRONT
const N = 48, BACK = 36, FRONT = 52, TOP = 8;

/* Outlines */

const round = (x, y, w, h, radius) => { // clockwise from the left side, 12 points a corner
  const r = [radius].flat(), out = [];
  [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([right, low], i) => {
    const q = Math.max(0, Math.min(r[i] ?? r[0], w / 2, h / 2)), cx = right ? x + w - q : x + q, cy = low ? y + h - q : y + q;
    for (let k = 0; k < N / 4; k++) { const t = Math.PI * (1 + i / 2 + k / (N / 4 - 1) / 2); out.push([cx + q * Math.cos(t), cy + q * Math.sin(t)]); }
  });
  return out;
};
const along = path => { // keep every corner, share the other points out by length
  const area = path.reduce((s, [x, y], i) => { const [a, b] = path[(i + 1) % path.length]; return s + x * b - a * y; }, 0);
  if (area < 0) path = [...path].reverse();
  const from = path.reduce((b, p, i) => p[0] * 1.2 + p[1] < path[b][0] * 1.2 + path[b][1] ? i : b, 0);
  path = [...path.slice(from), ...path.slice(0, from)];
  const len = path.map((p, i) => Math.hypot(p[0] - path[(i + 1) % path.length][0], p[1] - path[(i + 1) % path.length][1])), all = len.reduce((a, b) => a + b);
  const share = len.map(l => 1 + Math.floor(l / all * (N - path.length)));
  while (share.reduce((a, b) => a + b) < N) share[len.map((l, i) => l / share[i]).reduce((b, v, i, a) => v > a[b] ? i : b, 0)]++;
  return path.flatMap((p, i) => { const q = path[(i + 1) % path.length]; return Array.from({ length: share[i] }, (_, k) => [p[0] + (q[0] - p[0]) * k / share[i], p[1] + (q[1] - p[1]) * k / share[i]]); });
};

/* Shapes: b box, c circle, p polygon, heart, ribbon */

const make = (points, fill, o = 1) => ({ points, fill: [fill].flat(), o });
const b = (x, y, w, h, r, fill, o) => make(round(x, y, w, h, r), fill, o);
const c = (x, y, d, fill, o) => b(x - d / 2, y - d / 2, d, d, d / 2, fill, o);
const p = (path, fill, o) => make(along(path), fill, o);
const diamond = (x, y, s, fill) => p([[x, y - s], [x + s, y], [x, y + s], [x - s, y]], fill);
const heart = (x, y, s, fill) => make(Array.from({ length: N }, (_, i) => {
  const t = Math.PI * 2 * i / N - Math.PI / 2;
  return [x + 16 * Math.sin(t) ** 3 * s / 33, y - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2) * s / 33];
}), fill);
const ribbon = (at, width, fill, o) => { // a stroke along a curve
  const half = N / 2, pts = Array.from({ length: half }, (_, i) => at(i / (half - 1)));
  const side = s => pts.map(([x, y], i) => { const [a, d] = pts[Math.max(0, i - 1)], [e, f] = pts[Math.min(half - 1, i + 1)], l = Math.hypot(e - a, f - d) || 1; return [x - (f - d) / l * width / 2 * s, y + (e - a) / l * width / 2 * s]; });
  return make([...side(-1), ...side(1).reverse()], fill, o);
};
const LOGO = [[[0, 0], [140, 0], [140, 260], [0, 411]], [[419, 0], [590, 0], [140, 488], [140, 750], [0, 750], [0, 452]],
  [[625, 0], [675, 0], [675, 740], [534, 600], [534, 440], [226, 440], [351, 300], [534, 300], [534, 98]], [[190, 466], [361, 466], [647, 750], [473, 750]]];
const logo = (x, y, h, fill, o) => LOGO.map(s => p(s.map(([u, v]) => [x + u * h / 750, y + v * h / 750]), fill, o));
const lines = (x, y, widths, gap, h, fill, o) => widths.map((w, i) => b(x, y + i * gap, w, h, h / 2, fill, o));
const bars = (x, y, widths, h, fill) => { let at = x; return widths.map(w => { const s = b(at, y, w, h, 0, fill); at += w + 3; return s; }); };
const turn = (cx, cy, deg, list) => { // place shapes drawn around 0, 0
  const a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
  return list.map(s => ({ ...s, points: s.points.map(([x, y]) => [cx + x * cs - y * sn, cy + x * sn + y * cs]) }));
};

const fill = (list, size) => { // spare shapes wait, unseen, in the middle of the object
  if (list.length > size) throw new Error(`Too many shapes: ${list.length} of ${size}`);
  const host = list.find(s => s.o === 1), n = host.points.length, x = host.points.reduce((s, q) => s + q[0], 0) / n, y = host.points.reduce((s, q) => s + q[1], 0) / n;
  return [...list, ...Array.from({ length: size - list.length }, () => ({ ...c(x, y, 6, host.fill), o: 0 }))];
};
const scene = (back, front, mark, top = []) => [...fill(back, BACK), ...fill(front, FRONT), ...mark, ...fill([front.find(s => s.o === 1), ...top], TOP + 1).slice(1)];

/* Materials */

// The Guild's three colours. The build fills these in from content/settings.json.
const RED = '#e5352b', GREEN = '#12a150', BLUE = '#2f62f0';
const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const tint = (c, k) => blend(c, '#ffffff', k), shade = (c, k) => blend(c, '#000000', k), ink = c => [tint(c, .14), shade(c, .2)];
const R = ink(RED), G = ink(GREEN), B = ink(BLUE);

const PAPER = ['#ffffff', '#d9dde3'], INK = ['#3d434e', '#15171c'], NIGHT = ['#23272f', '#0b0c0f'], STEEL = ['#aab2bf', '#69717f'];
const TEXT = '#1a1d23', FAINT = '#b4bac4', PALE = '#e7eaee', SHADE = '#000000';

export const poses = {
  // Letterhead, edge-painted business cards, pen
  brand: scene(
    turn(222, 282, -7, [
      b(-140, -196, 300, 420, 4, SHADE, .1), b(-146, -202, 302, 416, 3, SHADE, .22), b(-150, -208, 300, 412, 2, PAPER),
      ...logo(-122, -180, 34, TEXT),
      ...lines(58, -178, [64, 48, 56], 12, 5, FAINT), b(-122, -108, 128, 11, 2, TEXT),
      ...lines(-122, -80, [238, 244, 226, 240, 150], 14, 5, FAINT), ...lines(-122, 4, [242, 230, 244, 236, 96], 14, 5, FAINT),
      ribbon(t => [-120 + t * 92, 106 - Math.sin(t * 15) * 13 * (1 - t * .6)], 3, '#1a1d23'), b(-122, 126, 74, 5, 2, FAINT),
      b(-150, 194, 300, 10, 0, R), b(-122, 176, 110, 4, 2, FAINT), b(20, 176, 102, 4, 2, FAINT),
    ]),
    [
      ...turn(382, 356, 15, [b(-134, -70, 290, 176, 8, SHADE, .25), b(-145, -80, 290, 172, 8, R), b(-145, -86, 290, 172, 8, INK), b(-118, -60, 60, 6, 3, STEEL), b(-118, -46, 38, 5, 2, STEEL, .7)]),
      ...turn(372, 424, -5, [
        b(-136, -72, 304, 186, 8, SHADE, .12), b(-144, -78, 302, 182, 8, SHADE, .28),
        b(-150, -74, 300, 176, 8, R), b(-150, -80, 300, 176, 8, ['#e9ecf0', '#bcc2cb']), b(-150, -83, 300, 176, 8, R), b(-150, -89, 300, 176, 8, PAPER),
        b(-18, -46, 1.5, 90, 0, FAINT), b(6, -44, 112, 12, 2, TEXT), b(6, -24, 74, 6, 3, FAINT),
        c(10, 8, 7, R), c(10, 24, 7, R), c(10, 40, 7, R), ...lines(22, 5, [92, 106, 78], 16, 6, '#7b8391'),
      ]),
      ...turn(492, 196, 32, [
        b(-2, -120, 18, 226, 9, SHADE, .22), b(-9, -124, 18, 176, [9, 9, 0, 0], INK), b(-9, 52, 18, 5, 0, R), p([[-9, 57], [9, 57], [3, 92], [-3, 92]], STEEL), p([[-3, 92], [3, 92], [0, 104]], TEXT),
        b(8, -112, 5, 70, 2, STEEL), b(-5, -116, 3, 160, 1.5, '#ffffff', .28), b(-9, -40, 18, 3, 0, STEEL),
      ]),
    ],
    turn(372, 424, -5, logo(-118, -38, 74, TEXT)),
  ),

  // Carton and bottle
  packaging: scene(
    [
      p([[70, 500], [330, 500], [390, 528], [96, 532]], SHADE, .25), b(84, 168, 178, 334, 2, PAPER), p([[262, 168], [314, 142], [314, 474], [262, 502]], ['#c3c8d0', '#969ca8']),
      p([[84, 168], [262, 168], [314, 142], [140, 142]], ['#ffffff', '#eceff2']), b(84, 420, 178, 82, 0, G), p([[262, 420], [314, 393], [314, 474], [262, 502]], [shade(GREEN, .3), shade(GREEN, .5)]),
      ...logo(108, 200, 52, TEXT), b(108, 274, 124, 14, 2, TEXT), b(108, 296, 92, 14, 2, TEXT), ...lines(108, 326, [126, 118, 124, 70], 12, 5, FAINT),
      ...bars(108, 440, [4, 2, 6, 2, 3, 5, 2], 34, '#ffffff'), c(228, 458, 34, '#ffffff'), c(228, 458, 26, G),
      p([[274, 200], [302, 186], [302, 192], [274, 206]], '#7f8693'), p([[274, 214], [296, 203], [296, 209], [274, 220]], '#7f8693'), p([[274, 228], [302, 214], [302, 220], [274, 234]], '#7f8693'),
      b(84, 166, 178, 3, 0, '#ffffff'), b(160, 142, 60, 5, 2, '#c3c8d0'), b(84, 414, 178, 2, 0, TEXT),
    ],
    [
      b(330, 498, 220, 26, 13, SHADE, .28),
      b(332, 212, 178, 300, [66, 66, 20, 20], [shade(GREEN, .22), shade(GREEN, .78)]), b(342, 262, 158, 240, [40, 40, 14, 14], [shade(GREEN, .5), shade(GREEN, .88)]), b(386, 146, 70, 80, 4, [shade(GREEN, .22), shade(GREEN, .68)]),
      b(380, 134, 82, 16, 4, INK), b(376, 70, 90, 70, [12, 12, 4, 4], INK), ...Array.from({ length: 9 }, (_, i) => b(384 + i * 9, 82, 2.5, 52, 1, '#5b6370', .8)), b(376, 70, 90, 7, [7, 7, 0, 0], '#6a7280', .7),
      b(332, 300, 178, 152, 0, PAPER), b(332, 300, 178, 12, 0, G), b(332, 446, 178, 6, 0, TEXT), b(436, 326, 56, 9, 1, TEXT), b(436, 340, 42, 9, 1, TEXT), ...lines(436, 358, [58, 52, 44], 9, 4, FAINT),
      b(352, 400, 66, 5, 2, '#7b8391'), b(352, 410, 50, 5, 2, FAINT), b(352, 422, 58, 5, 2, FAINT), ...bars(438, 398, [3, 2, 5, 2, 4, 2, 3], 32, TEXT),
      b(478, 300, 32, 152, 0, SHADE, .1), b(496, 300, 14, 152, 0, SHADE, .12), b(332, 300, 10, 152, 0, SHADE, .06),
      b(346, 250, 11, 44, 5, '#ffffff', .55), b(346, 458, 11, 36, 5, '#ffffff', .35), b(488, 262, 6, 34, 3, '#ffffff', .22), b(394, 154, 7, 56, 3, '#ffffff', .45), b(340, 498, 162, 6, 3, tint(GREEN, .5), .4),
    ],
    logo(352, 326, 62, TEXT),
    [b(332, 300, 178, 1.5, 0, '#ffffff')],
  ),

  // A campaign: two cards behind a phone
  social: scene(
    [
      ...turn(150, 318, -10, [b(-88, -112, 206, 252, 14, SHADE, .24), b(-100, -126, 200, 250, 14, B), c(14, -34, 128, [tint(BLUE, .4), tint(BLUE, .1)]), c(14, -34, 82, PAPER), b(-80, 52, 116, 16, 2, '#ffffff'), b(-80, 75, 84, 16, 2, '#ffffff'), b(-80, 102, 54, 6, 3, '#ffffff', .7), ...logo(56, 88, 24, '#ffffff')]),
      ...turn(458, 262, 9, [b(-88, -112, 206, 252, 14, SHADE, .24), b(-100, -126, 200, 250, 14, PAPER), b(-80, -104, 104, 13, 2, TEXT), b(-80, -84, 68, 6, 3, FAINT),
        ...[44, 70, 58, 96, 122].map((h, i) => b(-80 + i * 34, 72 - h, 24, h, 3, i === 4 ? B : INK)), b(-80, 78, 160, 2, 0, FAINT), b(-80, 94, 88, 6, 3, FAINT), b(-80, 106, 60, 6, 3, FAINT)]),
    ],
    [
      b(208, 88, 224, 470, 38, SHADE, .16), b(200, 78, 218, 466, 38, SHADE, .3), b(190, 68, 220, 464, 38, STEEL), b(193, 71, 214, 458, 36, NIGHT), b(200, 78, 200, 444, 30, ['#ffffff', '#eef0f3']),
      b(268, 86, 64, 17, 8.5, '#0b0c0f'), b(218, 91, 28, 7, 3.5, TEXT), b(362, 91, 20, 8, 3, TEXT),
      ...[228, 274, 320, 366].flatMap((x, i) => [c(x, 134, 38, [R, G, B, FAINT][i]), c(x, 134, 32, [STEEL, INK, ['#d3d8df', '#a3aab6'], STEEL][i])]),
      c(224, 178, 24, INK), b(242, 169, 66, 7, 3.5, TEXT), b(242, 181, 42, 6, 3, FAINT), c(374, 178, 4, TEXT), c(382, 178, 4, TEXT),
      b(200, 198, 200, 194, 0, ['#4b5260', '#15171c']), c(330, 262, 74, B), p([[200, 392], [200, 346], [262, 282], [340, 392]], ['#2c313a', '#0f1114']), p([[270, 392], [346, 306], [400, 354], [400, 392]], ['#6d7584', '#23272f']), p([[262, 282], [276, 301], [262, 312], [246, 299]], '#ffffff', .85),
      heart(222, 414, 24, R), c(254, 412, 21, TEXT), c(254, 412, 16, '#f6f7f8'), p([[274, 403], [296, 403], [284, 423], [281, 412]], TEXT), p([[370, 402], [382, 402], [382, 423], [376, 417], [370, 423]], TEXT),
      b(212, 434, 82, 7, 3.5, TEXT), ...lines(212, 449, [170, 148], 11, 5, FAINT), b(212, 474, 60, 5, 2.5, FAINT),
      b(200, 487, 200, 1.2, 0, PALE), ...[226, 263, 300, 337, 374].map((x, i) => i === 2 ? b(x - 8, 494, 16, 16, 5, B) : c(x, 502, 13, i ? FAINT : TEXT)),
      b(368, 292, 116, 52, 16, SHADE, .25),
    ],
    logo(218, 216, 44, '#ffffff'),
    [b(362, 284, 118, 52, 16, R), p([[384, 334], [402, 334], [388, 350]], R[1]), heart(388, 311, 26, '#ffffff'), b(410, 301, 52, 9, 4, '#ffffff'), b(410, 316, 34, 7, 3.5, '#ffffff', .7)],
  ),

  // Posters and a flyer, with printer's marks
  print: scene(
    turn(388, 262, 7, [
      b(-128, -190, 280, 408, 3, SHADE, .24), b(-140, -204, 280, 404, 2, INK), c(8, -58, 214, R), c(8, -58, 150, INK), c(8, -58, 88, PAPER), b(8, -166, 132, 108, 0, INK),
      ...[0, 1, 2, 3, 4].map(i => b(20, -156 + i * 20, 108, 9, 0, STEEL)), b(-116, 78, 180, 24, 2, '#ffffff'), b(-116, 110, 126, 24, 2, '#ffffff'), ...lines(-116, 150, [90, 78, 84], 12, 5, STEEL), ...lines(20, 150, [96, 88, 60], 12, 5, STEEL), ...logo(-116, -184, 26, '#ffffff'),
    ]),
    [
      ...turn(216, 304, -5, [
        b(-134, -198, 310, 428, 3, SHADE, .12), b(-142, -206, 306, 424, 3, SHADE, .26), b(-152, -216, 304, 428, 2, PAPER),
        b(-130, -194, 260, 236, 0, ['#e4e8ed', '#cbd1d9']), c(-46, -86, 148, R), b(-130, -76, 118, 118, [0, 118, 0, 0], INK), b(12, -194, 118, 118, [0, 0, 118, 0], B), c(71, -17, 104, PAPER), c(71, -17, 66, INK), c(71, -17, 26, G),
        ...[0, 1, 2, 3].map(i => b(-118 + i * 14, -182, 6, 74, 0, TEXT)),
        b(-130, 62, 214, 26, 2, TEXT), b(-130, 96, 158, 26, 2, TEXT), ...lines(-130, 140, [108, 100, 106, 64], 11, 5, '#8a92a0'), ...lines(-4, 140, [66, 60, 48], 11, 5, '#8a92a0'),
        ...['#0098d4', '#d9127a', '#ffcf00', '#1a1d23'].map((k, i) => c(-124 + i * 15, 199, 10, k)), b(120, 199, 16, 1.4, 0, TEXT), b(127.3, 192, 1.4, 16, 0, TEXT),
        p([[112, 212], [152, 174], [152, 212]], '#8f97a5'), p([[112, 212], [152, 174], [118, 178]], ['#ffffff', '#c5cbd3']),
        b(-34, -230, 68, 26, 1, '#f2e6c9', .8),
      ]),
      ...turn(452, 452, 12, [
        b(-74, -100, 172, 232, 3, SHADE, .28), b(-84, -112, 168, 226, 2, R), b(-84, -112, 56, 226, 0, SHADE, .08), b(-29, -112, 1.5, 226, 0, '#ffffff', .4), b(27, -112, 1.5, 226, 0, '#ffffff', .4),
        b(-68, -92, 116, 15, 1, '#ffffff'), b(-68, -71, 82, 15, 1, '#ffffff'), c(20, 6, 84, PAPER), p([[-6, 22], [16, -14], [44, 22]], INK), b(-68, 74, 92, 6, 3, '#ffffff', .8), b(-68, 86, 70, 6, 3, '#ffffff', .8),
      ]),
    ],
    turn(216, 304, -5, logo(88, 128, 46, TEXT)),
  ),

  // Laptop dashboard, phone app, and the file they were designed in
  uiux: scene(
    [
      p([[20, 424], [490, 424], [520, 446], [40, 452]], SHADE, .28), b(44, 112, 432, 296, 16, STEEL), b(47, 115, 426, 290, 14, NIGHT), b(58, 128, 404, 262, 3, PAPER), c(260, 121.5, 4, '#59616e'),
      p([[14, 404], [506, 404], [506, 412], [490, 424], [30, 424], [14, 412]], ['#d5dae1', '#8c94a2']), b(222, 404, 76, 7, [0, 0, 6, 6], '#7a8290'),
      b(58, 128, 84, 262, 0, INK), ...logo(72, 142, 22, '#ffffff'), b(68, 184, 64, 18, 5, G), ...lines(76, 214, [44, 50, 38, 46], 20, 5, STEEL), b(158, 144, 96, 11, 2, TEXT), b(158, 161, 60, 5, 2.5, FAINT), c(442, 151, 18, STEEL),
      ...[158, 256].flatMap(x => [b(x, 180, 88, 50, 6, '#ffffff'), b(x + 10, 190, 34, 5, 2.5, FAINT), b(x + 10, 204, 52, 11, 2, TEXT)]),
      b(158, 242, 186, 134, 6, '#ffffff'), ...[38, 62, 50, 84, 70, 100].map((h, i) => b(170 + i * 28, 366 - h, 17, h, 3, i === 5 ? G : ['#8b93a1', '#343a45'])),
    ],
    [
      b(382, 166, 186, 392, 34, SHADE, .16), b(374, 158, 182, 390, 34, SHADE, .3), b(364, 148, 184, 388, 34, STEEL), b(367, 151, 178, 382, 32, NIGHT), b(373, 157, 166, 370, 27, ['#ffffff', '#eceff3']),
      b(428, 164, 56, 15, 7.5, '#0b0c0f'), b(388, 168, 24, 6, 3, TEXT), b(504, 168, 18, 7, 3, TEXT), b(388, 194, 54, 6, 3, FAINT), b(388, 205, 82, 11, 2, TEXT), c(516, 206, 24, INK),
      b(386, 232, 140, 88, 12, G), c(506, 238, 62, '#ffffff', .14), b(400, 284, 76, 12, 2, '#ffffff'), b(400, 303, 42, 5, 2.5, '#ffffff', .75), b(488, 246, 22, 16, 3, tint(GREEN, .82)),
      ...[404, 438, 472, 506].flatMap((x, i) => [c(x, 346, 27, i ? '#dfe3e9' : TEXT), i === 3 ? c(x, 346, 9, TEXT) : b(x - 5, 341, 10, 10, i * 2, i ? TEXT : '#ffffff')]),
      b(388, 376, 58, 8, 2, TEXT), ...[402, 434, 466].flatMap((y, i) => [b(388, y - 5, 24, 24, 7, [R, G, B][i]), b(420, y - 1, [56, 46, 62][i], 6, 3, TEXT), b(420, y + 9, 34, 5, 2.5, FAINT), b(498, y + 2, 26, 7, 3, i === 1 ? G[1] : TEXT)]),
      b(432, 517, 48, 4, 2, TEXT),
    ],
    logo(400, 246, 26, '#ffffff'),
    [b(382, 226, 7, 7, 1, '#15171c'), b(523, 226, 7, 7, 1, '#15171c'), b(382, 319, 7, 7, 1, '#15171c'), b(523, 319, 7, 7, 1, '#15171c'),
      p([[540, 330], [540, 366], [549, 358], [556, 373], [563, 370], [556, 355], [568, 355]], B), b(554, 376, 44, 18, 5, B), b(561, 383, 30, 4, 2, '#ffffff')],
  ),

  // Animation software: onion skins on a path, keyframes on a timeline
  motion: scene(
    [
      b(58, 66, 508, 322, 14, SHADE, .26), b(46, 54, 508, 318, 14, STEEL), b(48, 56, 504, 314, 13, INK), c(66, 72, 9, B), c(81, 72, 9, '#8b93a1'), c(96, 72, 9, '#8b93a1'), b(258, 68, 84, 7, 3.5, STEEL),
      b(58, 88, 484, 246, 3, PAPER), b(58, 292, 484, 42, 0, ['#e0e4ea', '#c3c9d2']),
      ribbon(t => { const u = 1 - t; return [u * u * u * 96 + 3 * u * u * t * 170 + 3 * u * t * t * 250 + t * t * t * 340, u * u * u * 270 + 3 * u * u * t * 60 + 3 * u * t * t * 70 + t * t * t * 250]; }, 2.5, '#15171c'),
      ribbon(t => [96 + 74 * t, 270 - 150 * t], 1.5, '#15171c', .7), ribbon(t => [340 - 72 * t, 250 - 128 * t], 1.5, '#15171c', .7),
      c(96, 270, 46, B, .16), c(136, 188, 46, B, .26), c(186, 138, 46, B, .4), c(248, 140, 46, B, .6), c(302, 188, 46, B, .8), c(340, 250, 48, B), b(316, 280, 50, 8, 4, SHADE, .22), c(331, 240, 13, '#ffffff', .5),
      b(92, 266, 8, 8, 1, '#15171c'), c(170, 120, 9, '#15171c'), c(268, 122, 9, '#15171c'), b(336, 246, 8, 8, 1, '#ffffff'),
      p([[290, 346], [290, 362], [304, 354]], '#ffffff'), b(256, 347, 4, 14, 1, STEEL), p([[272, 347], [272, 361], [262, 354]], STEEL), b(334, 347, 4, 14, 1, STEEL), p([[322, 347], [322, 361], [332, 354]], STEEL), b(66, 351, 48, 6, 3, STEEL), b(488, 351, 46, 6, 3, STEEL),
    ],
    [
      b(34, 402, 544, 164, 14, SHADE, .28), b(22, 390, 544, 160, 14, STEEL), b(24, 392, 540, 156, 13, INK), b(24, 416, 112, 132, [0, 0, 0, 13], NIGHT), b(136, 392, 428, 24, [0, 13, 0, 0], ['#4a515e', '#2a2f38']),
      ...Array.from({ length: 9 }, (_, i) => b(150 + i * 48, i % 2 ? 408 : 402, 1.5, i % 2 ? 8 : 14, 0, STEEL)), ...[434, 466, 498, 526].map((y, i) => b(48, y, [58, 44, 66, 38][i], 6, 3, STEEL)), ...[434, 466, 498, 526].map((y, i) => c(38, y + 3, 7, [B, R, G, STEEL][i])),
      b(150, 426, 214, 22, 5, B), b(210, 458, 292, 22, 5, R), b(150, 490, 132, 20, 5, G), b(296, 490, 196, 20, 5, G),
      diamond(168, 437, 6, '#ffffff'), diamond(246, 437, 6, '#ffffff'), diamond(346, 437, 6, '#ffffff'), diamond(230, 469, 6, '#ffffff'), diamond(410, 469, 6, '#ffffff'),
      ...[8, 16, 11, 20, 14, 22, 12, 18, 9, 15, 21, 10].map((h, i) => b(152 + i * 30, 530 - h / 2, 18, h, 2, '#8b93a1', .8)),
    ],
    logo(412, 142, 104, TEXT),
    [b(326, 398, 2.5, 148, 1, '#ffffff'), p([[319, 394], [335.5, 394], [335.5, 406], [327.2, 414], [319, 406]], '#ffffff')],
  ),
};

/* Drawing */

export const path = q => q.points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

// `every` gives each shape its own gradient, ready to be animated.
export const drawing = (name, { every = false, id = 'g' } = {}) => {
  const used = poses[name].map((q, i) => [q, i]).filter(([q]) => every || q.o), two = q => every || q.fill[1];
  return `<defs>${used.filter(([q]) => two(q)).map(([q, i]) => `<linearGradient id="${id}${i}" x2="1" y2="1"><stop stop-color="${q.fill[0]}"/><stop offset="1" stop-color="${q.fill[1] || q.fill[0]}"/></linearGradient>`).join('')}</defs>`
    + used.map(([q, i]) => `<polygon points="${path(q)}" fill="${two(q) ? `url(#${id}${i})` : q.fill[0]}"${q.o === 1 && !every ? '' : ` opacity="${q.o}"`}/>`).join('');
};
export const picture = name => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">${drawing(name)}</svg>`;
