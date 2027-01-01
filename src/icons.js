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

/* Larger scenes for the home page and the service pages, in the same hand. 560 by 460. */
const logo = (x, y, w, cls = 'fi') => `<svg x="${x}" y="${y}" width="${w}" height="${w / .9}" viewBox="0 0 675 750"><path class="${cls}" d="${MARK}"/></svg>`;
const tile = (x, y, w, h, r = 12) => pa(box(x, y, w, h, r)) + ln(box(x, y, w, h, r));
const row = (x, y, ...widths) => ln(widths.map((w, i) => `M${x} ${y + i * 16}H${x + w}`).join(''), 'soft');
const EASE = 'M84 232C236 232 232 76 476 76';

export const scenes = {
  // The mark on its guides, with the type, the colours and the card that come from it.
  brand: tile(30, 28, 330, 330) + gd('M101 28V358M289 28V358M30 89H360M30 298H360') + `<g class="turn">${gd(ring(195, 193, 141))}</g>`
    + `<svg x="101" y="89" width="188" height="209" viewBox="0 0 675 750" overflow="visible"><path class="fi" d="${MARK}"/><path class="ln mk2" pathLength="1" d="${MARK}"/></svg>` + an([101, 89], [289, 89], [101, 298], [289, 298])
    + tile(384, 28, 146, 138) + `<text class="fi word" x="457" y="120" text-anchor="middle">Aa</text>`
    + tile(384, 190, 146, 168) + fi(box(402, 208, 110, 58, 6)) + `<path class="in" d="${box(402, 276, 50, 64, 6)}"/>` + `<path class="ti" d="${box(462, 276, 50, 64, 6)}"/>`
    + `<g class="lift low">${tile(206, 304, 236, 134)}${logo(230, 330, 42, 'in')}${row(230, 400, 84)}${row(338, 346, 78, 56, 68)}${fi('M206 424H442V426Q442 438 430 438H218Q206 438 206 426Z')}</g>`,
  // An open carton with the jar that goes in it.
  packaging: gd('M60 176V112M340 176V112M200 236V170') + pa('M200 240L340 176V346L200 420L60 346V176Z') + fi('M200 240L340 176V346L200 420Z') + ln('M60 176V346L200 420L340 346V176') + ln('M200 240V420') + ln('M60 176L200 240L340 176')
    + `<g transform="matrix(1 .457 0 1 88 236)">${`<svg width="42" height="47" viewBox="0 0 675 750"><path class="in" d="${MARK}"/></svg>`}${ln('M0 72H74M0 88H52', 'soft')}</g>` + ln('M232 348L306 311M232 366L282 341', 'soft')
    + `<g class="lift">${pa('M200 46L352 112L200 180L48 112Z')}${ln('M200 46L352 112L200 180L48 112Z')}${ln('M124 79L276 146V176')}${an([200, 46], [352, 112], [200, 180], [48, 112])}</g>`
    + pa('M394 208H506Q522 208 522 226V396Q522 420 498 420H402Q378 420 378 396V226Q378 208 394 208Z') + fi('M378 262H522V366H378Z') + ln('M394 208H506Q522 208 522 226V396Q522 420 498 420H402Q378 420 378 396V226Q378 208 394 208Z') + ln('M378 262H522M378 366H522')
    + tile(390, 160, 120, 48, 9) + ln('M414 172V196M438 172V196M462 172V196M486 172V196', 'soft') + logo(426, 284, 48, 'wh') + an([378, 262], [522, 262], [378, 366], [522, 366]),
  // Three posts that belong to one feed, and what people do with them.
  social: `<g class="fan a wide">${tile(160, 92, 240, 270)}${row(188, 318, 120, 84)}</g><g class="fan b wide">${tile(160, 92, 240, 270)}${fi(box(184, 116, 192, 110, 8))}${row(188, 318, 120, 84)}</g>`
    + tile(150, 52, 260, 330) + `<circle class="in" cx="184" cy="84" r="14"/>` + ln('M210 78H282M210 92H254', 'soft') + `<path class="ti" d="M150 114H410V304H150Z"/>` + `<circle class="wh" cx="338" cy="168" r="26"/>` + fi('M150 304V262L222 190L288 256L326 220L410 290V304Z') + ln('M150 262L222 190L288 256L326 220L410 290') + ln('M150 114H410M150 304H410')
    + ln('M176 334C164 326 165 315 171 314C174 314 176 316 176 318C176 316 178 314 181 314C187 315 188 326 176 334Z') + ln(ring(212, 324, 10)) + row(168, 354, 150)
    + `<g class="beat">${pa(box(372, 190, 118, 62, 16))}${fi(box(372, 190, 118, 62, 16))}${ln(box(372, 190, 118, 62, 16))}<path class="wh" d="M404 236C388 225 389 210 398 209C402 209 404 212 404 214C404 212 406 209 410 209C419 210 420 225 404 236Z"/>${`<path class="ln wl" pathLength="1" d="M432 214H468M432 229H456"/>`}</g>` + an([150, 52], [410, 52], [150, 382], [410, 382]),
  // A poster coming off the press, trimmed to its marks, with the folded flyer beside it.
  print: gd('M60 12V36M24 48H48M310 12V36M322 48H346M60 424V448M24 412H48M310 424V448') + pa('M60 48H310V412H60Z') + `<g class="ink">${fi('M60 48H310V292H60Z')}</g>` + `<circle class="wh" cx="185" cy="160" r="74"/><path class="in" d="M111 160A74 74 0 0 1 259 160Z"/>` + ln(ring(185, 160, 74)) + ln('M60 48H310V412H60Z') + ln('M60 292H310')
    + ln('M84 326H250M84 350H210', 'fat') + row(84, 380, 120) + `<g class="roll-bar far">${tile(40, 280, 290, 24, 12)}</g>` + an([60, 48], [310, 48], [60, 412], [310, 412])
    + pa('M368 150L424 126V370L368 394Z') + pa('M424 126L480 150V394L424 370Z') + pa('M480 150L536 126V370L480 394Z') + fi('M424 126L480 150V394L424 370Z') + ln('M368 150L424 126L480 150L536 126V370L480 394L424 370L368 394Z') + ln('M424 126V370M480 150V394') + ln('M382 176L410 164M382 196L410 184M382 216L402 207M494 176L522 164M494 196L522 184M494 216L514 207', 'soft')
    + `<circle class="fi" cx="392" cy="62" r="17"/><circle class="ti" cx="438" cy="62" r="17"/><circle class="in" cx="484" cy="62" r="17"/>` + ln(ring(392, 62, 17) + ring(438, 62, 17) + ring(484, 62, 17)),
  // A page and its phone version, being tested.
  uiux: tile(24, 40, 440, 316) + ln('M24 84H464') + `<circle class="ti" cx="48" cy="62" r="7"/><circle class="fi" cx="70" cy="62" r="7"/><circle class="in" cx="92" cy="62" r="7"/>` + ln('M330 62H440', 'soft') + ln('M56 130H224M56 158H184', 'fat') + row(56, 190, 160, 132)
    + `<g class="press">${fi(box(56, 234, 124, 42, 10))}${ln(box(56, 234, 124, 42, 10))}${`<path class="ln wl" pathLength="1" d="M82 255H154"/>`}</g>` + `<path class="ti" d="${box(264, 114, 172, 162)}"/>` + fi('M264 262L322 200L364 242L390 218L436 262V264Q436 276 424 276H276Q264 276 264 264Z') + `<circle class="wh" cx="392" cy="156" r="18"/>` + ln(box(264, 114, 172, 162)) + ln('M56 312H152M184 312H280M312 312H408', 'soft')
    + tile(386, 150, 150, 286, 22) + ln('M440 170H482') + `<path class="ti" d="${box(404, 190, 114, 92, 8)}"/>` + fi('M404 274L442 234L470 262L486 248L518 276Q517 282 510 282H412Q404 282 404 274Z') + ln(box(404, 190, 114, 92, 8)) + row(404, 306, 96, 66) + fi(box(404, 344, 114, 30, 8)) + ln(box(404, 344, 114, 30, 8)) + row(404, 396, 114, 80)
    + `<g class="point"><path class="cur" d="M150 262L222 290L189 303L174 334Z"/></g>` + an([24, 40], [464, 40], [24, 356]),
  // An easing curve above the timeline it drives.
  motion: tile(36, 28, 488, 252) + gd('M84 76H476V232H84ZM214 76V232M345 76V232M84 154H476') + ln('M84 232H236', 'thin') + ln('M476 76H232', 'thin') + ln(EASE, 'mid') + `<circle class="fi solid" cx="236" cy="232" r="8"/><circle class="fi solid" cx="232" cy="76" r="8"/>` + an([84, 232], [476, 76]) + `<circle class="go-dot far" r="16"/>`
    + tile(36, 302, 488, 130) + ln('M36 334H524') + ln('M60 318H90M150 318H156M220 318H226M290 318H296M360 318H366M430 318H436', 'soft') + fi(box(110, 346, 210, 20, 6)) + ln(box(110, 346, 210, 20, 6)) + `<path class="ti" d="${box(190, 374, 250, 20, 6)}"/>` + ln(box(190, 374, 250, 20, 6)) + `<path class="in" d="${box(300, 402, 180, 20, 6)}"/>` + ln('M56 356H84M56 384H84M56 412H84', 'soft')
    + `<g class="head"><path class="de" d="M118 302H142V318L130 330L118 318Z"/><path class="dl" d="M130 326V432"/></g>`,
};
export const scene = (name, cls = '') => `<svg class="icon scene ${cls}" viewBox="0 0 560 460" aria-hidden="true">${scenes[name] || scenes.brand}</svg>`;
