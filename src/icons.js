// The icon set. Each discipline is a line drawing made the way a designer makes one: guides, curves and anchor points.
// Classes: ln = a line that draws itself, fi = the blue part, pa = paper behind a line, gd = a guide, an = anchor points.
// A group named after its movement (lift, fan, press…) is animated in style.css.
const MARK = 'M0 0H140V260L0 411ZM419 0H590L140 488V750H0V452ZM625 0H675V740L534 600V440H226L351 300H534V98ZM190 466H361L647 750H473Z';
const ln = (d, cls = '') => `<path class="ln ${cls}" pathLength="1" d="${d}"/>`;
const pa = d => `<path class="pa" d="${d}"/>`;
const fi = d => `<path class="fi" d="${d}"/>`;
const gd = d => `<path class="gd" d="${d}"/>`;
const an = (...at) => at.map(([x, y]) => `<rect class="an" x="${x - 5}" y="${y - 5}" width="10" height="10"/>`).join('');
const box = (x, y, w, h, r = 10) => `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
const ring = (x, y, r) => `M${x} ${y - r}A${r} ${r} 0 1 1 ${x - .01} ${y - r}Z`;
const CURVE = 'M44 190C132 190 108 52 196 52';

export const icons = {
  // A mark being built on its guides.
  brand: gd('M73 14V226M167 14V226M14 68H226M14 172H226') + `<g class="turn">${gd(ring(120, 120, 92))}</g>`
    + `<svg x="73.2" y="68" width="93.6" height="104" viewBox="0 0 675 750" overflow="visible"><path class="fi" d="${MARK}"/><path class="ln mk" pathLength="1" d="${MARK}"/></svg>` + an([73, 68], [167, 68], [73, 172], [167, 172]),
  // A carton with its lid coming off.
  packaging: pa('M120 120L206 78V164L120 212L34 164V78Z') + fi('M120 120L206 78V164L120 212Z') + ln('M34 78V164L120 212L206 164V78') + ln('M120 120V212') + ln('M34 78L120 120L206 78') + gd('M34 78V50M206 78V50M120 120V92')
    + `<g class="lift">${pa('M120 22L212 62L120 106L28 62Z')}${ln('M120 22L212 62L120 106L28 62Z')}${ln('M74 42L166 84V104')}${an([120, 22], [212, 62], [120, 106], [28, 62])}</g>`,
  // Three posts from one feed.
  social: `<g class="fan a">${pa(box(70, 44, 100, 128))}${ln(box(70, 44, 100, 128))}</g><g class="fan b">${pa(box(70, 44, 100, 128))}${ln(box(70, 44, 100, 128))}</g>`
    + pa(box(64, 48, 112, 144)) + ln(box(64, 48, 112, 144)) + ln('M80 162H132M80 176H112')
    + `<g class="beat">${fi('M120 136C88 114 90 84 107 82C115 81 119 87 120 92C121 87 125 81 133 82C150 84 152 114 120 136Z')}${ln('M120 136C88 114 90 84 107 82C115 81 119 87 120 92C121 87 125 81 133 82C150 84 152 114 120 136Z')}</g>` + an([64, 48], [176, 48], [64, 192], [176, 192]),
  // A sheet with its crop marks, and the ink going down.
  print: gd('M56 14V36M14 50H42M184 14V36M198 50H226M56 204V226M14 190H42M184 204V226M198 190H226') + pa('M56 50H184V190H56Z')
    + `<g class="ink">${fi('M56 50H184V132H56Z')}</g>` + ln('M56 50H184V190H56Z') + ln('M56 132H184') + ln(ring(120, 91, 23)) + ln('M74 150H166M74 168H132')
    + `<g class="roll-bar">${pa(box(42, 124, 156, 16, 8))}${ln(box(42, 124, 156, 16, 8))}</g>` + an([56, 50], [184, 50], [56, 190], [184, 190]),
  // A page, a phone and the pointer that tests them.
  uiux: pa(box(24, 42, 168, 132)) + ln(box(24, 42, 168, 132)) + ln('M24 68H192') + ln('M44 90H104M44 106H88') + `<g class="press">${fi(box(44, 126, 62, 26, 8))}${ln(box(44, 126, 62, 26, 8))}</g>`
    + pa(box(142, 84, 70, 128, 14)) + ln(box(142, 84, 70, 128, 14)) + ln('M168 98H186') + ln('M156 176H198M156 190H182') + fi(box(156, 114, 42, 46, 6)) + ln(box(156, 114, 42, 46, 6))
    + `<g class="point">${`<path class="cur" d="M92 142L134 158L115 166L106 184Z"/>`}</g>` + an([24, 42], [24, 174]),
  // An easing curve, and the thing it moves.
  motion: gd('M44 52H196V190H44Z') + gd('M44 121H196M120 52V190') + ln('M44 190H132', 'thin') + ln('M196 52H108', 'thin') + ln(CURVE)
    + `<circle class="fi solid" cx="132" cy="190" r="7"/><circle class="fi solid" cx="108" cy="52" r="7"/>` + an([44, 190], [196, 52]) + `<circle class="go-dot" r="13"/>`,
};
export const icon = (name, cls = '') => `<svg class="icon ${cls}" data-icon viewBox="0 0 240 240" aria-hidden="true">${icons[name] || icons.brand}</svg>`;
