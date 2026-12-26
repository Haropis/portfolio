import { poses, points } from './shapes.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* The illustration. Each shape keeps its colour and flows to its next outline. */

const ease = t => t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
const TIME = 1300, LAG = 45;

function makeToy(svg) {
  const els = $$('polygon', svg), at = poses[svg.dataset.pose].map(q => q.map(p => [...p]));
  let raf = 0, seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(svg);
  return {
    get seen() { return seen; },
    pose(name) {
      const from = at.map(q => q.map(p => [...p])), to = poses[name], start = performance.now(), end = still.matches ? 0 : TIME;
      cancelAnimationFrame(raf);
      const step = now => {
        let busy = false;
        els.forEach((el, i) => {
          const t = end ? Math.max(0, Math.min(1, (now - start - i * LAG) / (end - LAG * els.length))) : 1, k = ease(t);
          if (t < 1) busy = true;
          at[i].forEach((p, n) => { p[0] = from[i][n][0] + (to[i][n][0] - from[i][n][0]) * k; p[1] = from[i][n][1] + (to[i][n][1] - from[i][n][1]) * k; });
          el.setAttribute('points', points(at[i]));
        });
        if (busy) raf = requestAnimationFrame(step);
      };
      step(start);
    },
  };
}

// Swap words where they stand: fade out, change, fade in.
function swap(el, text) {
  if (el.textContent === text && !el.fading) return;
  el.fading?.cancel();
  if (still.matches) { el.textContent = text; return; }
  const out = el.fading = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-in', fill: 'forwards' });
  out.onfinish = () => { el.textContent = text; out.cancel(); el.fading = null; el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: 'ease-out' }); };
}

const makeStage = (el, word) => {
  const toy = makeToy($('[data-toy]', el)), page = el.closest('main'), buttons = $$('[data-id]', el);
  return { toy, buttons, show(b) {
    buttons.forEach(o => o.setAttribute('aria-pressed', o === b));
    swap($('[data-word]', el), b.dataset[word]); swap($('[data-line]', el), b.dataset.text);
    page.style.cssText = b.dataset.tone; toy.pose(b.dataset.pose);
  } };
};

for (const el of $$('[data-hero]')) {
  const { toy, buttons, show } = makeStage(el, 'makes'), hold = $('[data-hold]', el);
  let n = 0, playing = !still.matches, last = performance.now();
  const go = i => { n = i; last = performance.now(); show(buttons[i]); };
  const set = p => { playing = p; hold.setAttribute('aria-label', p ? 'Pause the animation' : 'Play the animation'); $('path', hold).setAttribute('d', p ? 'M7 5h2.5v14H7zM14.5 5H17v14h-2.5z' : 'M8 5l11 7-11 7z'); };
  buttons.forEach((b, i) => b.addEventListener('click', () => { set(false); go(i); }));
  hold.addEventListener('click', () => { set(!playing); if (playing) go((n + 1) % buttons.length); });
  set(playing); el.closest('main').style.cssText = buttons[0].dataset.tone;
  setInterval(() => { if (playing && toy.seen && !document.hidden && performance.now() - last > 4200) go((n + 1) % buttons.length); }, 200);
}

/* Work filter */

const workPage = $('.workpage'), workStage = workPage && makeStage($('[data-work]'), 'name');
function filter(id) {
  if (!workPage) return;
  const b = workStage.buttons.find(o => o.dataset.id === id) || workStage.buttons[0], known = b.dataset.id;
  workStage.show(b);
  let count = 0;
  $$('[data-d]', workPage).forEach(a => { a.hidden = known && !a.dataset.d.split(' ').includes(known); if (!a.hidden) count++; });
  $('[data-count]', workPage).textContent = count === 1 ? '1 project' : `${count} projects`;
}
const single = !!$('[data-page]');
workStage?.buttons.forEach(b => b.addEventListener('click', () => {
  const id = b.dataset.id; filter(id);
  history.replaceState(null, '', single ? '#work' + (id && '-' + id) : id ? '#' + id : location.pathname);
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
