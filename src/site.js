import { LOGO_AT, poses, path } from './shapes.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* The illustration: every shape flows to its next outline and colour */

const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, mix = (a, b, k) => a + (b - a) * k;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const size = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)); };
const state = name => poses[name].map((q, i) => ({ o: q.o, points: q.points, big: size(q.points) > 9000 || (i >= LOGO_AT && i < LOGO_AT + 4), fill: [q.fill[0], q.fill[1] || q.fill[0]].map(rgb) }));
const TIME = 1100, LAG = 3;

function makeToy(svg) {
  const els = $$('polygon', svg), stops = els.map(e => [...$(e.getAttribute('fill').slice(4, -1), svg).children]);
  let at = state(svg.dataset.pose), raf = 0, seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(svg);
  return {
    get seen() { return seen; },
    pose(name) {
      const from = at, to = state(name), start = performance.now();
      cancelAnimationFrame(raf);
      const step = now => {
        let busy = false;
        at = to.map((b, i) => {
          const a = from[i], t = still.matches ? 1 : Math.max(0, Math.min(1, (now - start - i * LAG) / TIME)), k = ease(t);
          if (t < 1) busy = true;
          if (!a.o && !b.o) return b;
          // Objects and the logo stay solid. Small details fade while they travel, so the middle stays clean.
          const q = t === 1 ? b : { big: b.big, o: mix(a.o, b.o, k) * (a.big || b.big ? 1 : 1 - .96 * Math.sin(Math.PI * k)), points: a.points.map((p, n) => [mix(p[0], b.points[n][0], k), mix(p[1], b.points[n][1], k)]), fill: a.fill.map((c, n) => c.map((v, m) => mix(v, b.fill[n][m], k))) };
          els[i].setAttribute('points', path(q)); els[i].setAttribute('opacity', q.o);
          q.fill.forEach((c, n) => stops[i][n].setAttribute('stop-color', `rgb(${c.map(Math.round).join()})`));
          return q;
        });
        if (busy) raf = requestAnimationFrame(step);
      };
      step(start);
    },
  };
}

/* Words */

const wait = ms => new Promise(r => setTimeout(r, ms));
let typing = 0;
// Rub out the old words, type the new ones, then show the line below at once.
async function type(word, line, text, after) {
  const mine = ++typing, box = word.closest('.niche');
  line.classList.add('off'); box.classList.add('busy');
  if (!still.matches) {
    while (word.textContent && !text.startsWith(word.textContent)) { word.textContent = word.textContent.slice(0, -1); await wait(26); if (mine !== typing) return; }
    await wait(120);
    while (mine === typing && word.textContent !== text) { word.textContent = text.slice(0, word.textContent.length + 1); await wait(62); }
    if (mine !== typing) return;
  }
  word.textContent = text; line.textContent = after;
  line.classList.remove('off'); box.classList.remove('busy');
}
const swap = (el, text) => { if (el.textContent === text) return; el.textContent = text; if (!still.matches) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }); };

const makeStage = el => {
  const toy = makeToy($('[data-toy]', el)), word = $('[data-word]', el), line = $('[data-line]', el);
  return { show(b) {
    swap(word, b.dataset.name); swap(line, b.dataset.text);
    toy.pose(b.dataset.pose);
  } };
};

// Home page: type what gets made, one discipline after another, and light up its name below.
for (const el of $$('[data-hero]')) {
  const names = $$('[data-makes]', el), word = $('[data-word]', el), line = $('[data-line]', el), hold = $('[data-hold]', el), me = $('.me', el);
  let n = 0, playing = !still.matches, last = performance.now(), seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(el);
  const go = i => { n = i; last = performance.now(); names.forEach((a, k) => a.classList.toggle('on', k === i)); type(word, line, names[i].dataset.makes, names[i].dataset.text); };
  const set = p => { playing = p; hold.setAttribute('aria-label', p ? 'Pause the typing' : 'Play the typing'); $('path', hold).setAttribute('d', p ? 'M7 5h2.5v14H7zM14.5 5H17v14h-2.5z' : 'M8 5l11 7-11 7z'); };
  hold.addEventListener('click', () => { set(!playing); if (playing) go((n + 1) % names.length); });
  names[0].classList.add('on'); set(playing);
  setInterval(() => { if (playing && seen && !document.hidden && performance.now() - last > 5400) go((n + 1) % names.length); }, 200);
  // The portrait drifts a little against the words, which stay put.
  if (me && matchMedia('(hover: hover)').matches) el.addEventListener('pointermove', e => { if (!still.matches) me.style.translate = `${(.5 - e.clientX / innerWidth) * 18}px ${(.5 - e.clientY / innerHeight) * 8}px`; });
}

/* Project filter: the pills over a grid of cards */

const makeGrid = el => {
  const pills = $$('[data-id]', el), cards = $$('[data-d]', el), most = +el.dataset.most || Infinity;
  return { pills, show(id) {
    const known = pills.some(b => b.dataset.id === id) ? id : '', before = new Map(cards.filter(c => !c.hidden).map(c => [c, c.getBoundingClientRect()]));
    pills.forEach(b => b.setAttribute('aria-pressed', b.dataset.id === known));
    const match = cards.filter(c => !known || c.dataset.d.split(' ').includes(known));
    cards.forEach(c => { c.hidden = match.indexOf(c) < 0 || match.indexOf(c) >= most; });
    $('[data-count]', el).textContent = match.length > most ? `${most} of ${match.length} projects` : match.length === 1 ? '1 project' : `${match.length} projects`;
    // Cards that stay slide to their new place. New ones fade in.
    if (!still.matches && before.size) for (const c of cards) if (!c.hidden) {
      const a = before.get(c), b = c.getBoundingClientRect();
      if (!a) c.animate([{ opacity: 0, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'ease-out' });
      else if (a.x !== b.x || a.y !== b.y) c.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.2,.8,.2,1)' });
    }
    return pills.find(b => b.dataset.id === known);
  } };
};
const workPage = $('.workpage'), single = !!$('[data-page]');
const workStage = workPage && makeStage(workPage), workGrid = workPage && makeGrid($('[data-grid]', workPage));
const filter = id => { if (workPage) workStage.show(workGrid.show(id)); };
for (const el of $$('[data-grid]')) {
  const here = workPage?.contains(el), g = here ? workGrid : makeGrid(el);
  g.pills.forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.id;
    if (!here) return g.show(id);
    filter(id);
    history.replaceState(null, '', single ? '#work' + (id && '-' + id) : id ? '#' + id : location.pathname);
  }));
}

/* One-page preview: show the page named in the address */

function route() {
  if (!single) return filter(location.hash.slice(1));
  const h = location.hash.slice(1) || 'home', mains = $$('[data-page]');
  const m = mains.find(x => x.dataset.page === h) || (h.startsWith('work-') ? mains.find(x => x.dataset.page === 'work') : mains[0]);
  mains.forEach(x => { x.hidden = x !== m; });
  filter(h.startsWith('work-') ? h.slice(5) : '');
  $$('.menu').forEach(d => { d.open = false; });
  scrollTo(0, 0);
}
addEventListener('hashchange', route); route();

/* Brief builder. A "Start a project" button on a service page ticks that service. */

let need = () => {};
const store = { get: () => { try { return sessionStorage.getItem('need'); } catch { return ''; } }, set: v => { try { sessionStorage.setItem('need', v); } catch { /* not allowed here */ } } };
for (const a of $$('[data-start]')) a.addEventListener('click', () => { store.set(a.dataset.start); need(a.dataset.start); });

for (const f of $$('[data-brief]')) {
  const said = $('[data-said]', f);
  need = id => { const box = id && $('#need-' + id, f); if (box) { box.checked = true; sync(); } };
  const brief = () => { const d = new FormData(f), need = d.getAll('need');
    return { subject: need.length ? `Project: ${need.join(', ')}` : 'New project', body: ['Hello,', d.get('about') || 'I have a project to talk about.', need.length && `What I need: ${need.join(', ')}`, `Timing: ${d.get('when')}`, d.get('who')].filter(Boolean).join('\n\n') }; };
  const sync = () => { const b = brief(); $('[data-send]', f).href = `mailto:${f.dataset.to}?subject=${encodeURIComponent(b.subject)}&body=${encodeURIComponent(b.body)}`; };
  f.addEventListener('input', sync); f.addEventListener('submit', e => e.preventDefault()); sync();
  $('[data-copy]', f).addEventListener('click', async () => { const b = brief();
    try { await navigator.clipboard.writeText(`${b.subject}\n\n${b.body}`); said.textContent = `Copied. Paste it into a message to ${f.dataset.to}.`; }
    catch { said.textContent = "Couldn't copy. Use Open in email instead."; } });
}
need(store.get()); store.set('');
