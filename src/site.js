import { poses, points } from './shapes.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* The toy: eight pieces on springs */

const rgb = h => { const n = parseInt(h.slice(1).length === 3 ? h.slice(1).replace(/./g, '$&$&') : h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
const flat = q => [q.x, q.y, q.w, q.h, q.r, ...q.t, ...q.b, ...rgb(q.f)];

function makeToy(svg) {
  const els = $$('polygon', svg);
  let name = svg.dataset.pose, to = poses[name].map(flat), raf = 0, seen = false, last = 0, mouse = null;
  const at = to.map(a => [...a]), v = to.map(a => a.map(() => 0));
  const draw = () => at.forEach((a, i) => {
    els[i].setAttribute('points', points({ x: a[0], y: a[1], w: Math.max(0, a[2]), h: Math.max(0, a[3]), r: a[4], t: [Math.max(0, a[5]), Math.max(0, a[6])], b: [Math.max(0, a[7]), Math.max(0, a[8])] }));
    els[i].setAttribute('fill', `rgb(${a.slice(9).map(c => Math.max(0, Math.min(255, Math.round(c)))).join()})`);
  });
  const step = now => {
    const dt = Math.min(.032, (now - last) / 1000 || .016); last = now;
    let busy = name === 'motion';
    at.forEach((a, i) => {
      const k = 130 - i * 7, c = 15 - i * .3;
      a.forEach((val, j) => {
        let goal = to[i][j];
        if (j === 0 && name === 'motion' && i > 5) goal = 270 + Math.sin(now / 900) * 195;
        if (j < 2 && mouse) { const dx = a[0] - mouse[0], dy = a[1] - mouse[1], d = Math.hypot(dx, dy) || 1; if (d < 150) goal += (j ? dy : dx) / d * (150 - d) * .5; }
        const soft = j > 8 ? 1.6 : 1;
        v[i][j] += ((goal - val) * k - v[i][j] * c * soft) * dt;
        a[j] += v[i][j] * dt;
        if (Math.abs(v[i][j]) > .4 || Math.abs(goal - a[j]) > .2) busy = true;
      });
    });
    draw();
    raf = seen && busy ? requestAnimationFrame(step) : 0;
  };
  const wake = () => { if (!raf && seen && !still.matches) { last = performance.now(); raf = requestAnimationFrame(step); } };
  const local = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 540, (e.clientY - r.top) / r.height * 540]; };
  svg.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mouse = local(e); wake(); } });
  svg.addEventListener('pointerleave', () => { mouse = null; wake(); });
  svg.addEventListener('pointerdown', e => {
    const [x, y] = local(e);
    at.forEach((a, i) => { const dx = a[0] - x, dy = a[1] - y, d = Math.hypot(dx, dy) || 1; v[i][0] += dx / d * 1500; v[i][1] += dy / d * 1500; v[i][4] += (i % 2 ? 1 : -1) * 900; });
    wake();
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wake(); }).observe(svg);
  return {
    get seen() { return seen; },
    pose(n) { name = n; to = poses[n].map(flat); if (still.matches) { to.forEach((t, i) => { at[i] = [...t]; v[i].fill(0); }); draw(); } else wake(); },
  };
}

for (const svg of $$('[data-toy]')) {
  const toy = makeToy(svg);
  if (svg.dataset.toy === 'cycle') {
    const order = ['mark', 'motion', 'photo', 'packaging', 'uiux', 'social', 'print']; let n = 0;
    setInterval(() => { if (toy.seen && !still.matches && !document.hidden) toy.pose(order[n = (n + 1) % order.length]); }, 2200);
  }
  if (svg.dataset.toy === 'hero') hero(toy, svg.closest('[data-hero]'));
}

function hero(toy, el) {
  const buttons = $$('[data-id]', el), hold = $('[data-hold]', el), page = el.parentElement;
  let n = 0, playing = !still.matches;
  const show = i => {
    n = i; const b = buttons[i];
    buttons.forEach(o => o.setAttribute('aria-pressed', o === b));
    $('[data-word]', el).textContent = b.dataset.makes; $('[data-line]', el).textContent = b.dataset.text;
    page.style.setProperty('--now', b.dataset.color); toy.pose(b.dataset.id);
  };
  const set = p => { playing = p; hold.setAttribute('aria-label', p ? 'Pause the animation' : 'Play the animation'); $('path', hold).setAttribute('d', p ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M6 4l14 8-14 8z'); };
  buttons.forEach((b, i) => b.addEventListener('click', () => { set(false); show(i); }));
  hold.addEventListener('click', () => { set(!playing); if (playing) show((n + 1) % buttons.length); });
  set(playing);
  setInterval(() => { if (playing && toy.seen && !document.hidden) show((n + 1) % buttons.length); }, 3000);
}

/* Work filter */

const workPage = $('.workpage');
function filter(id) {
  if (!workPage) return;
  const known = $$('[data-f]', workPage).some(b => b.dataset.f === id) ? id : '';
  $$('[data-f]', workPage).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === known));
  let count = 0;
  $$('[data-d]', workPage).forEach(a => { a.hidden = known && !a.dataset.d.split(' ').includes(known); if (!a.hidden) count++; });
  $('[data-count]', workPage).textContent = count === 1 ? '1 project' : `${count} projects`;
}
const single = !!$('[data-page]');
$$('[data-f]').forEach(b => b.addEventListener('click', () => {
  filter(b.dataset.f);
  history.replaceState(null, '', single ? '#work' + (b.dataset.f && '-' + b.dataset.f) : b.dataset.f ? '#' + b.dataset.f : location.pathname);
}));

/* One-page preview: show the page named in the address */

function route() {
  if (!single) return filter(location.hash.slice(1));
  const h = location.hash.slice(1) || 'home', mains = $$('[data-page]');
  const m = mains.find(x => x.dataset.page === h) || (h.startsWith('work-') ? mains.find(x => x.dataset.page === 'work') : mains[0]);
  mains.forEach(x => { x.hidden = x !== m; });
  filter(h.startsWith('work-') ? h.slice(5) : '');
  scrollTo(0, 0);
}
addEventListener('hashchange', route); route();

/* Take the mark apart */

for (const el of $$('[data-apart]')) {
  const els = $$('g polygon', el), move = x => els.forEach((e, i) => { const q = poses.mark[i]; e.setAttribute('points', points({ ...q, x: q.x + (q.x - 270) * .22 * x, y: q.y + (q.y - 249) * .75 * x, r: q.r + (i % 2 ? 1 : -1) * 14 * x })); });
  $('input', el).addEventListener('input', e => { move(e.target.value / 100); el.style.setProperty('--gap', e.target.value / 100); });
}

/* Brief builder */

for (const f of $$('[data-brief]')) {
  const said = $('[data-said]', f);
  const brief = () => { const d = new FormData(f), need = d.getAll('need');
    return { subject: need.length ? `Project: ${need.join(', ')}` : 'New project', body: [`Hi Haropis,`, d.get('about') || 'I have a project to talk about.', need.length && `What I need: ${need.join(', ')}`, `Timing: ${d.get('when')}`, d.get('who')].filter(Boolean).join('\n\n') }; };
  const sync = () => { const b = brief(); $('[data-send]', f).href = `mailto:${f.dataset.to}?subject=${encodeURIComponent(b.subject)}&body=${encodeURIComponent(b.body)}`; };
  f.addEventListener('input', sync); f.addEventListener('submit', e => e.preventDefault()); sync();
  $('[data-copy]', f).addEventListener('click', async () => { const b = brief();
    try { await navigator.clipboard.writeText(`${b.subject}\n\n${b.body}`); said.textContent = `Copied. Paste it into a message to ${f.dataset.to}.`; }
    catch { said.textContent = "Couldn't copy. Use Open in email instead."; } });
}
