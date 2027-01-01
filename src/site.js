import { icon } from './icons.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');

/* Icons draw themselves when they come into view, then move. Pointing at one plays its movement again. */

const play = el => { el.classList.remove('go'); void el.getBoundingClientRect(); el.classList.add('go'); };
const draw = new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting) return; draw.unobserve(e.target); e.target.classList.add('seen'); setTimeout(play, 1300, e.target); }), { threshold: .35 });
const watch = el => { draw.observe(el); (el.closest('a') || el).addEventListener('pointerenter', () => { if (el.classList.contains('seen')) play(el); }); };
$$('.icon:not(.small)').forEach(watch); $$('.icon.small').forEach(el => el.classList.add('seen'));

/* Blocks rise into place as the page scrolls. Anything already on screen stays put. */

if (!still.matches) {
  const rise = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { rise.unobserve(e.target); e.target.classList.add('up'); } }), { rootMargin: '0px 0px -8%' });
  for (const el of $$('.lead,.pills,.tile,.svc li,.who .in>*,.ask .in,.steps li,.points li,.cols>*,.shot,.sheet img,.gallery figure,.next .in')) {
    if (el.offsetParent && el.getBoundingClientRect().top < innerHeight * .9) continue;
    el.style.setProperty('--n', [...el.parentElement.children].indexOf(el) % 3); el.classList.add('rise'); rise.observe(el);
  }
}

/* Words */

const SOFT = 'cubic-bezier(.2,.8,.2,1)';
// The old word rolls up and out, the new one rolls in, and the frame around them resizes to fit.
function roll(chip, line, text, after) {
  const word = $('[data-word]', chip), from = chip.offsetWidth;
  if (still.matches) { word.textContent = text; line.textContent = after; return; }
  const old = word.cloneNode(true); old.removeAttribute('data-word'); old.className = 'old'; word.after(old);
  word.textContent = text;
  const to = chip.offsetWidth;
  old.animate([{ transform: 'none' }, { transform: 'translateY(-115%)' }], { duration: 480, easing: SOFT, fill: 'forwards' }).finished.then(() => old.remove());
  word.animate([{ transform: 'translateY(115%)' }, { transform: 'none' }], { duration: 480, easing: SOFT });
  chip.animate([{ width: from + 'px' }, { width: to + 'px' }], { duration: 480, easing: SOFT });
  line.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140 }).finished.then(() => { line.textContent = after; line.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: SOFT }); });
}
const swap = (el, text) => { if (el.textContent === text) return; el.textContent = text; if (!still.matches) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }); };

// The work page: the icon at the top is redrawn for the discipline that was picked.
const makeStage = el => {
  const stage = $('[data-stage]', el), word = $('[data-word]', el), line = $('[data-line]', el);
  let now = '';
  return { show(b) {
    swap(word, b.dataset.name); swap(line, b.dataset.text);
    if (now === b.dataset.id) return;
    now = b.dataset.id; stage.innerHTML = icon(b.dataset.pose); watch(stage.firstElementChild);
  } };
};

// Home page: what gets made, one discipline after another.
for (const el of $$('[data-hero]')) {
  const list = JSON.parse($('[data-makes]', el).textContent), chip = $('[data-chip]', el), line = $('[data-line]', el), me = $('.me', el), strip = $('.strip', el.parentElement), hold = $('[data-hold]', strip);
  let n = 0, playing = !still.matches, last = performance.now() + 1500, seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(el);
  const go = () => { n = (n + 1) % list.length; last = performance.now(); roll(chip, line, ...list[n]); };
  const set = p => { playing = p; strip.classList.toggle('off', !p); hold.setAttribute('aria-label', p ? 'Pause the moving text' : 'Play the moving text'); $('path', hold).setAttribute('d', p ? 'M7 5h2.5v14H7zM14.5 5H17v14h-2.5z' : 'M8 5l11 7-11 7z'); };
  hold.addEventListener('click', () => { set(!playing); if (playing) go(); });
  set(playing);
  setInterval(() => { if (playing && seen && !document.hidden && performance.now() - last > 3600) go(); }, 200);
  // The portrait drifts a little against the words, which stay put.
  if (me && matchMedia('(hover: hover)').matches) el.addEventListener('pointermove', e => { if (!still.matches) me.style.translate = `${(.5 - e.clientX / innerWidth) * 22}px ${(.5 - e.clientY / innerHeight) * 10}px`; });
}

/* The fan of recent pieces */

for (const el of $$('[data-deck]')) {
  const cards = $$('li', el); let top = 0;
  const step = by => { const n = cards.length, was = cards[top]; top = (top + by + n) % n;
    cards.forEach((c, k) => { const i = (k - top + n) % n; c.style.setProperty('--i', i); c.inert = i > 0; });
    const thrown = by > 0 ? was : cards[top];
    if (!still.matches) thrown.animate([{ translate: '0 0' }, { translate: by > 0 ? '-62% -4%' : '-62% 0', offset: .45 }, { translate: '0 0' }], { duration: 650, easing: 'ease-in-out' });
    $('[data-at]', el).textContent = `${top + 1} of ${n}`; };
  $$('[data-step]', el).forEach(b => b.addEventListener('click', () => step(+b.dataset.step)));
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
