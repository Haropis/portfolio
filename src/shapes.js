// The Haropis mark is eight pieces. Every picture on the site that isn't a
// project image is made by moving those same eight pieces.
//
// A piece is a rectangle with its corners cut:
//   x, y  centre     w, h  size     r  rotation in degrees     f  fill
//   t: [across, down]  cut on the two top corners
//   b: [across, down]  cut on the two bottom corners
// The canvas is 540 x 540. Pieces are drawn in order, first at the back.

export const INK = '#111014', WHITE = '#ffffff';
const Y = '#ffc800', RED = '#f0402a', PINK = '#ff9ccf', BLUE = '#2348ff';

const p = (x, y, w, h, f = INK, t = [0, 0], b = t, r = 0) => ({ x, y, w, h, f, t, b, r });
const oct = (x, y, s, f = INK, r = 0) => p(x, y, s, s, f, [s * .293, s * .293], undefined, r);

export const poses = {
  // Measured from the logo file.
  mark: [
    oct(106, 184, 61), oct(429, 184, 61),
    p(270, 188, 38, 79),
    p(190, 249, 120, 38), p(350, 249, 120, 38),
    p(109, 348, 36, 158), p(270, 348, 40, 159), p(432, 348, 36, 158),
  ],
  // A bottle with a label.
  packaging: [
    p(270, 355, 210, 290, INK, [18, 18]),
    p(270, 182, 210, 64, INK, [68, 64], [0, 0]),
    p(270, 118, 74, 72),
    p(270, 58, 92, 44, WHITE, [8, 8], [0, 0]),
    p(270, 362, 210, 176, Y),
    oct(270, 336, 84, INK),
    p(270, 402, 120, 12), p(270, 426, 74, 12),
  ],
  // A post with a heart.
  social: [
    p(270, 270, 350, 440, WHITE, [26, 26]),
    p(270, 270, 350, 280, RED),
    oct(136, 90, 48),
    p(236, 90, 120, 18),
    oct(223, 236, 104, WHITE), oct(317, 236, 104, WHITE),
    p(270, 303, 198, 104, WHITE, [0, 0], [99, 104]),
    p(196, 450, 160, 18),
  ],
  // A poster held by two clips.
  print: [
    p(270, 288, 330, 440, WHITE),
    oct(270, 246, 250, RED),
    p(270, 296, 250, 150, INK, [125, 150], [0, 0]),
    p(206, 418, 160, 26), p(180, 454, 108, 14), p(360, 454, 64, 14),
    p(170, 64, 56, 44, INK, [12, 14], [0, 0]), p(370, 64, 56, 44, INK, [12, 14], [0, 0]),
  ],
  // A browser window and a phone.
  uiux: [
    p(238, 246, 420, 330, WHITE, [16, 16]),
    p(238, 105, 420, 48, INK, [16, 16], [0, 0]),
    oct(56, 105, 18, Y),
    p(160, 196, 200, 36), p(106, 262, 92, 40, BLUE, [10, 10]),
    p(418, 330, 176, 340, INK, [24, 24]),
    p(418, 322, 148, 268, Y),
    oct(418, 478, 22, WHITE),
  ],
  // A play button above a timeline.
  motion: [
    oct(270, 200, 290),
    p(284, 200, 128, 112, WHITE, [64, 112], [0, 0], 90),
    p(270, 440, 440, 16),
    p(120, 440, 44, 44, RED, [0, 0], undefined, 45), p(245, 440, 44, 44, RED, [0, 0], undefined, 45),
    p(395, 440, 44, 44, RED, [0, 0], undefined, 45),
    p(180, 440, 10, 100), p(180, 390, 40, 34, INK, [0, 0], [20, 14]),
  ],
  // A camera.
  photo: [
    p(270, 306, 440, 280, INK, [26, 26]),
    p(270, 146, 190, 62, INK, [40, 62], [0, 0]),
    p(118, 152, 70, 34, RED, [8, 8], [0, 0]),
    oct(270, 306, 230, WHITE), oct(270, 306, 186), oct(270, 306, 104, BLUE), oct(246, 282, 30, WHITE),
    p(428, 216, 62, 34, Y),
  ],
};
poses.brand = poses.mark;

export function points({ x, y, w, h, t, b, r }) {
  const X = w / 2, Yy = h / 2, a = r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return [
    [-X + t[0], -Yy], [X - t[0], -Yy], [X, -Yy + t[1]], [X, Yy - b[1]],
    [X - b[0], Yy], [-X + b[0], Yy], [-X, Yy - b[1]], [-X, -Yy + t[1]],
  ].map(([u, v]) => `${(x + u * c - v * s).toFixed(1)},${(y + u * s + v * c).toFixed(1)}`).join(' ');
}

export const pieces = (name, fill) =>
  poses[name].map(q => `<polygon points="${points(q)}" fill="${fill || q.f}"/>`).join('');

export const figure = (name, { fill, cls = '', label } = {}) =>
  `<svg class="${cls}" viewBox="0 0 540 540" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${pieces(name, fill)}</svg>`;
