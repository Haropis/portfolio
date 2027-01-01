import { icon, scene } from './icons.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.classList.add('js');

/* Icons draw themselves when they come into view, then move. Pointing at one plays its movement again. */

const play = el => { el.classList.remove('go'); void el.getBoundingClientRect(); el.classList.add('go'); };
const draw = new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting) return; draw.unobserve(e.target); e.target.classList.add('seen'); setTimeout(play, 1300, e.target); }), { threshold: .35 });
const watch = el => { draw.observe(el); (el.closest('a') || el).addEventListener('pointerenter', () => { if (el.classList.contains('seen')) play(el); }); };
$$('.icon').forEach(watch);

/* Blocks rise into place as the page scrolls. Anything already on screen stays put. */

if (!still.matches) {
  const rise = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { rise.unobserve(e.target); e.target.classList.add('up'); } }), { rootMargin: '0px 0px -8%' });
  for (const el of $$('.lead,.pills,.tile,.svc li,.who .in>*,.ask .in,.steps li,.points li,.cols>*,.shot,.sheet img,.gallery figure,.next .in')) {
    if (el.offsetParent && el.getBoundingClientRect().top < innerHeight * .9) continue;
    el.style.setProperty('--n', [...el.parentElement.children].indexOf(el) % 3); el.classList.add('rise'); rise.observe(el);
  }
}

/* Words */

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

// Home page: the second line of the headline, the sentence and the illustration change together. Everything else stays put.
const SOFT = 'cubic-bezier(.2,.8,.2,1)';
for (const el of $$('[data-hero]')) {
  const list = JSON.parse(el.dataset.list), word = $('[data-word]', el), line = $('[data-line]', el), show = $('[data-show]', el), hold = $('[data-hold]', el), ticks = $$('[data-tick]', el);
  let n = 0, playing = !still.matches, last = performance.now(), seen = true;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(el);
  const put = () => { show.innerHTML = scene(list[n][2]); const s = show.firstElementChild; void s.getBoundingClientRect(); watch(s); };
  const go = (to = (n + 1) % list.length) => {
    n = to; last = performance.now(); ticks.forEach((t, k) => t.setAttribute('aria-pressed', k === n));
    const [makes, text] = list[n];
    if (still.matches) { word.textContent = makes; line.textContent = text; put(); return; }
    const old = word.cloneNode(true); old.removeAttribute('data-word'); old.className = 'old'; word.after(old); word.textContent = makes;
    old.animate([{ transform: 'none' }, { transform: 'translateY(-110%)' }], { duration: 650, easing: SOFT, fill: 'forwards' }).finished.then(() => old.remove());
    word.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 650, easing: SOFT });
    line.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 }).finished.then(() => { line.textContent = text; line.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450 }); });
    show.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.then(a => { put(); a.cancel(); });
  };
  const set = p => { playing = p; el.classList.toggle('playing', p); hold.setAttribute('aria-label', `${p ? 'Pause' : 'Play'} the changing text and pictures`); $('path', hold).setAttribute('d', p ? 'M7 5h2.5v14H7zM14.5 5H17v14h-2.5z' : 'M8 5l11 7-11 7z'); };
  hold.addEventListener('click', () => { set(!playing); if (playing) go(); });
  ticks.forEach((t, k) => t.addEventListener('click', () => { if (k !== n) go(k); set(false); }));
  set(playing);
  // The canvas lights up under the pointer, and the illustration leans towards it.
  if (!still.matches && matchMedia('(hover: hover)').matches) el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    el.style.setProperty('--mx', x + 'px'); el.style.setProperty('--my', y + 'px');
    show.style.transform = `perspective(1100px) rotateY(${(x / r.width - .5) * 9}deg) rotateX(${(.5 - y / r.height) * 7}deg)`;
  });
  setInterval(() => { if (playing && seen && !document.hidden && performance.now() - last > 5600) go(); }, 200);
}

/* The large statement fills in word by word as it is scrolled past */

for (const el of $$('[data-fill]')) if (!still.matches) {
  el.innerHTML = el.textContent.trim().split(/\s+/).map(w => { const s = document.createElement('span'); s.textContent = w; return s.outerHTML; }).join(' ');
  const words = [...el.children];
  const fill = () => { const r = el.getBoundingClientRect(); if (!r.height) return; const k = (innerHeight * .86 - r.top) / (r.height + innerHeight * .34) * words.length; words.forEach((w, i) => w.classList.toggle('lit', i < k)); };
  addEventListener('scroll', fill, { passive: true }); addEventListener('hashchange', () => setTimeout(fill)); fill();
}

/* The closing wordmark rises letter by letter */

for (const el of $$('[data-giant]')) if (!still.matches) { el.classList.add('wait'); new IntersectionObserver(([e]) => el.classList.toggle('wait', !e.isIntersecting), { threshold: .25 }).observe(el); }

/* Projects: a label follows the pointer, and the picture that was clicked grows into the project page */

const views = $$('[data-view]');
for (const a of views) a.addEventListener('click', () => { views.forEach(o => { (o.querySelector('.frame') || o).style.viewTransitionName = ''; }); (a.querySelector('.frame') || a).style.viewTransitionName = 'lead'; });
if (views.length && matchMedia('(hover: hover)').matches) {
  const tag = document.createElement('div'); tag.className = 'tag'; tag.setAttribute('aria-hidden', 'true'); tag.textContent = 'View project'; document.body.append(tag);
  addEventListener('pointermove', e => { const on = e.target.closest?.('.frame, .ribbon a'); tag.classList.toggle('on', !!on); if (on) tag.style.translate = `${e.clientX}px ${e.clientY}px`; }, { passive: true });
  addEventListener('scroll', () => tag.classList.remove('on'), { passive: true });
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
addEventListener('hashchange', () => { if (single && document.startViewTransition && !still.matches) document.startViewTransition(route); else route(); }); route();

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
