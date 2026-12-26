// Builds the site into dist/. No packages to install: `node build.mjs`.
//   node build.mjs            the real site, one page per project
//   node build.mjs --single   one self-contained page in preview/, for sharing drafts
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { figure, pieces, poses } from './src/shapes.js';

const single = process.argv.includes('--single');
const out = single ? 'preview' : 'dist';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const site = JSON.parse(read('content/site.json'));
const all = readdirSync(new URL('content/projects', import.meta.url)).filter(f => f.endsWith('.json')).sort()
  .map(f => { try { return JSON.parse(read('content/projects/' + f)); } catch (e) { throw new Error(`content/projects/${f}: ${e.message}`); } });
const projects = all.filter(p => site.showPlaceholders || !p.placeholder);
const disc = Object.fromEntries(site.disciplines.map(d => [d.id, d]));
for (const p of projects) for (const d of p.disciplines) if (!disc[d]) throw new Error(`${p.slug}: unknown discipline "${d}". Use one of ${Object.keys(disc).join(', ')}.`);

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dark = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 120; };
const paras = s => s.split(/\n\n+/).map(t => `<p>${esc(t)}</p>`).join('');
const arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>';

let root = './';
const to = (path, filter) => single
  ? '#' + (filter ? 'work-' + filter : path.replace(/^work\/(?=.)/, '').replace(/\/$/, '') || 'home')
  : root + path + (filter ? '#' + filter : '');
const img = src => root + 'images/' + src;
const picture = (i, extra = '') => `<img src="${img(i.src)}" alt="${esc(i.alt || '')}" loading="lazy" decoding="async" ${extra}>`;

/* Covers drawn from the mark, used where a project has no image yet */

const mini = (name, x, y, s, fill) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 540 540">${pieces(name, fill)}</svg>`;
const scene = (inner, label) => `<svg class="art" viewBox="0 0 1200 900" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">${inner}</svg>`;
const art = {
  mark: () => scene(mini('mark', 280, 130, 640), 'The Haropis mark in black on yellow'),
  cartons: () => {
    const box = (x, y, w, h, front, side, ink) => {
      const d = w * .34, g = w * .3;
      return `<polygon points="${x + 20},${y + h} ${x + w + d},${y + h - d * .5} ${x + w + d + 190},${y + h - d * .5 + 34} ${x + w * .6},${y + h + 46}" fill="#c9421f"/>
        <polygon points="${x + w},${y} ${x + w + d},${y - d * .5} ${x + w + d},${y + h - d * .5} ${x + w},${y + h}" fill="${side}"/>
        <polygon points="${x},${y} ${x + w},${y} ${x + w * .86 + d / 2},${y - g - d * .25} ${x + w * .14 + d / 2},${y - g - d * .25}" fill="${front}"/>
        <polygon points="${x + w},${y} ${x + w + d},${y - d * .5} ${x + w * .86 + d / 2},${y - g - d * .25}" fill="${side}"/>
        <rect x="${x + w * .14 + d / 2}" y="${y - g - d * .25 - 34}" width="${w * .72}" height="36" fill="${side}"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${front}"/>
        <rect x="${x}" y="${y}" width="${w}" height="5" fill="${side}"/>
        ${mini('mark', x + w * .06, y + h * .1, w * .88, ink)}
        <rect x="${x + w * .14}" y="${y + h * .8}" width="${w * .5}" height="14" fill="${ink}"/><rect x="${x + w * .14}" y="${y + h * .8 + 28}" width="${w * .3}" height="10" fill="${ink}"/>`;
    };
    return scene(`<rect y="640" width="1200" height="260" fill="#e35433"/>
      ${box(130, 370, 210, 330, '#7fc0ff', '#4f95dc', '#111014')}${box(800, 330, 230, 380, '#ffc800', '#dba400', '#111014')}${box(430, 300, 270, 460, '#ffffff', '#d9d4d0', '#111014')}`, 'Three illustrated cartons printed with the Haropis mark');
  },
  posts: () => {
    const post = (x, y, bg, name, fill) => `<g transform="translate(${x} ${y})"><rect width="360" height="360" fill="${bg}"/>${mini(name, 30, 30, 300, fill)}</g>`;
    return scene(`<g transform="rotate(-8 600 450)">${[
      ['#ffc800', 'mark', '#111014'], ['#111014', 'photo'], ['#ffffff', 'motion'],
      ['#2348ff', 'mark', '#ffffff'], ['#f0402a', 'print'], ['#111014', 'mark', '#ffc800'],
      ['#ffffff', 'packaging'], ['#ffc800', 'uiux'], ['#7fc0ff', 'mark', '#111014'],
      ['#f0402a', 'mark', '#ffffff'], ['#ffffff', 'photo'], ['#2348ff', 'packaging'],
    ].map((a, i) => post(-150 + (i % 4) * 384, -120 + Math.floor(i / 4) * 384, ...a)).join('')}</g>`, 'A grid of illustrated social posts in black, yellow, blue and red');
  },
  posters: () => {
    const poster = (x, y, w, h, bg, inner) => `<rect x="${x + 16}" y="${y + 18}" width="${w}" height="${h}" fill="#4f95dc"/><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 300 424" preserveAspectRatio="xMidYMid slice"><rect width="300" height="424" fill="${bg}"/>${inner}</svg>
      <rect x="${x + w * .2}" y="${y - 16}" width="34" height="34" fill="#111014"/><rect x="${x + w * .8 - 34}" y="${y - 16}" width="34" height="34" fill="#111014"/>`;
    const bars = f => `<rect x="24" y="352" width="150" height="16" fill="${f}"/><rect x="24" y="378" width="96" height="9" fill="${f}"/><rect x="24" y="393" width="70" height="9" fill="${f}"/>`;
    return scene(`<rect y="800" width="1200" height="100" fill="#4f95dc"/>
      ${poster(70, 150, 330, 466, '#ffffff', mini('mark', -170, -110, 560, '#f0402a') + bars('#111014'))}
      ${poster(435, 110, 390, 551, '#111014', mini('mark', 20, 40, 260, '#ffc800') + bars('#ffffff'))}
      ${poster(860, 150, 330, 466, '#ffc800', mini('mark', -60, -160, 700, '#111014') + `<rect y="330" width="300" height="94" fill="#ffc800"/>` + bars('#111014'))}`, 'Three illustrated posters using the Haropis mark at different crops');
  },
  loop: () => `<div class="art loop">${toy('mark', 'cycle')}</div>`,
  title: p => `<div class="art lettering"><b>${esc(p.title)}</b><span>Images to come</span></div>`,
};
const toy = (name, mode = '') => `<svg class="toy" data-toy="${mode}" data-pose="${name}" viewBox="0 0 540 540" role="img" aria-label="The eight pieces of the Haropis mark, rearranged into a picture for each discipline">${pieces(name)}</svg>`;
const cover = p => p.cover?.items
  ? `<div class="art ${p.cover.layout}" role="img" aria-label="${esc(p.cover.alt)}"><div>${(p.cover.layout === 'stack' ? p.cover.items : Array.from({ length: 15 }, (_, i) => p.cover.items[(i + Math.floor(i / 5) * 2) % p.cover.items.length])).map(s => `<img src="${img(s)}" alt="" decoding="async">`).join('')}</div></div>`
  : p.cover
  ? `<img class="art ${p.cover.fit === 'contain' ? 'contain' : ''}" src="${img(p.cover.src)}" alt="${esc(p.cover.alt)}" decoding="async"${p.cover.position ? ` style="object-position:${p.cover.position}"` : ''}>`
  : art[p.art || 'title'](p);

/* Shared pieces of page */

const names = p => p.disciplines.map(d => disc[d].name).join(', ');
const tile = p => `<a class="tile" href="${to(`work/${p.slug}/`)}" data-d="${p.disciplines.join(' ')}">
  <span class="frame" style="background:${p.color}">${cover(p)}${p.placeholder ? '<em>Placeholder</em>' : ''}</span>
  <span class="cap"><b>${esc(p.title)}</b><i>${esc(names(p))}</i></span><span class="sum">${esc(p.summary)}</span></a>`;
const isRow = p => !p.cover && (!p.art || p.art === 'title');
const row = p => `<a class="row" href="${to(`work/${p.slug}/`)}" data-d="${p.disciplines.join(' ')}"><b>${esc(p.title)}</b><i>${esc(names(p))}</i><span>${esc(p.summary)}</span>${arrow}</a>`;
const contactBand = () => `<section class="band ask"><div class="in"><h2>Have something that needs designing?</h2>
  <p>Tell me what it is, who it's for and when you need it.</p>
  <p class="acts"><a class="btn" href="${to('contact/')}">Start a project ${arrow}</a><a class="mail" href="mailto:${esc(site.email)}">${esc(site.email)}</a></p></div>${figure('mark', { cls: 'crop' })}</section>`;
const head = (current, field) => `<header class="band top" style="--field:${field}"><nav class="in" aria-label="Main"><a class="home" href="${to('')}">${figure('mark', { fill: 'currentColor' })}<span>${esc(site.name)}</span></a>
  <span class="links">${[['work/', 'Work'], ['about/', 'About'], ['contact/', 'Contact']].map(([u, l]) => `<a href="${to(u)}"${current === u ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</span></nav></header>`;
const foot = () => `<footer class="band foot"><div class="in"><div>${figure('mark', { fill: '#fff' })}<p>${esc(site.fullName)}<br>${esc(site.studio)}, ${esc(site.location)}</p></div>
  <ul><li><a href="${to('work/')}">Work</a></li><li><a href="${to('about/')}">About</a></li><li><a href="${to('contact/')}">Contact</a></li></ul>
  <ul>${site.socials.map(s => `<li><a href="${esc(s.url)}" rel="me">${esc(s.label)}</a></li>`).join('')}</ul></div></footer>`;

/* Pages */

const home = () => `${head('', 'transparent')}
<section class="band hero" data-hero><div class="in">
  <div class="say"><h1>${esc(site.name)} makes <span data-word>${esc(site.disciplines[0].makes)}</span></h1>
    <p data-line>${esc(site.disciplines[0].text)}</p>
    <p class="acts"><a class="btn" href="${to('work/')}">See the work ${arrow}</a></p></div>
  <div class="stage">${toy('mark', 'hero')}</div>
  <div class="pick" role="group" aria-label="Choose a discipline">${site.disciplines.map((d, i) => `<button type="button" data-id="${d.id}" data-color="${d.color}" data-makes="${esc(d.makes)}" data-text="${esc(d.text)}" aria-pressed="${!i}">${esc(d.name)}</button>`).join('')}<button type="button" class="hold" data-hold aria-label="Pause the animation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button></div>
</div></section>
<section class="band"><div class="in"><div class="lead"><h2>Selected work</h2><a class="more" href="${to('work/')}">All projects ${arrow}</a></div>
  <div class="tiles mixed">${projects.filter(p => p.featured).map(tile).join('')}</div></div></section>
<section class="does"><h2 class="band">What I can make for you</h2>${site.disciplines.map(d => `<a class="band do" href="${to('work/', d.id)}" style="--c:${d.color}"><span class="in">${figure(d.id)}<b>${esc(d.name)}</b><span>${d.services.map(esc).join(', ')}</span>${arrow}</span></a>`).join('')}</section>
<section class="band who"><div class="in"><img src="${img('about/portrait.webp')}" alt="Haropis smiling with arms folded in front of an orange and purple backdrop" loading="lazy">
  <div><h2>One designer, start to finish</h2><p>I'm Oluwapelumi Adegboyega. Most people call me Haropis. I work from Lagos, and I've been designing for clients since 2019, now as The Design Guild.</p><p>I handle the logo, the pack it goes on, the posts that launch it and the app behind it, so the whole thing looks like it came from one place.</p><p class="acts"><a class="btn" href="${to('about/')}">More about me ${arrow}</a></p></div></div></section>
${contactBand()}${foot()}`;

const work = () => `${head('work/', '#fff')}<section class="band workpage"><div class="in"><h1>Work</h1>
  <div class="filter" role="group" aria-label="Filter by discipline"><button type="button" data-f="" aria-pressed="true">Everything</button>${site.disciplines.filter(d => projects.some(p => p.disciplines.includes(d.id))).map(d => `<button type="button" data-f="${d.id}" style="--c:${d.color}" aria-pressed="false">${esc(d.name)}</button>`).join('')}</div>
  <p class="count" role="status" data-count></p>
  <div class="tiles" data-list>${projects.filter(p => !isRow(p)).map(tile).join('')}</div>
  <div class="rows" data-list>${projects.filter(isRow).map(row).join('')}</div></div></section>${contactBand()}${foot()}`;

const about = () => `${head('about/', '#ff9ccf')}<section class="band aboutpage"><div class="in"><div><h1>Hi, I'm Haropis</h1><p class="big">I'm a digital designer and brand strategist in Lagos, Nigeria. I work as The Design Guild.</p></div>
  <img src="${img('about/portrait.webp')}" alt="Haropis smiling with arms folded in front of an orange and purple backdrop"></div></section>
<section class="band"><div class="in cols"><h2>How I work</h2><div class="prose"><p>I start with the people who'll use the thing. For an app that means interviews, personas and flows. For a pack or a poster it means knowing where it will be seen, and from how far away.</p><p>Then I sketch, build and test in rounds. You see work early, while it's still easy to change.</p></div></div></section>
<section class="band"><div class="in cols"><h2>Where I've worked</h2><ol class="jobs">${site.experience.map(j => `<li><span>${esc(j.when)}</span><b>${esc(j.role)}</b><i>${esc(j.where)}</i></li>`).join('')}</ol></div></section>
<section class="band"><div class="in cols"><h2>Tools I use</h2><ul class="chips">${site.tools.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></section>${contactBand()}${foot()}`;

const contact = () => `${head('contact/', '#ffc800')}<section class="band contactpage"><div class="in"><div><h1>Start a project</h1><p class="big">Fill this in and it becomes an email you can send me.</p>
  <p><a class="mail" href="mailto:${esc(site.email)}">${esc(site.email)}</a></p><ul class="soc">${site.socials.map(s => `<li><a href="${esc(s.url)}">${esc(s.label)}</a></li>`).join('')}</ul></div>
  <form data-brief data-to="${esc(site.email)}"><fieldset><legend>What do you need?</legend><div class="opts">${site.disciplines.map(d => `<label style="--c:${d.color}"><input type="checkbox" id="need-${d.id}" name="need" value="${esc(d.name)}"><span>${esc(d.name)}</span></label>`).join('')}</div></fieldset>
  <label for="who">Your name<input id="who" name="who" autocomplete="name"></label>
  <label for="when">When do you need it?<select id="when" name="when"><option>I'm flexible</option><option>Within two weeks</option><option>Within a month</option><option>In one to three months</option></select></label>
  <label for="about">About the project<textarea id="about" name="about" rows="5"></textarea></label>
  <p class="acts"><a class="btn" data-send href="mailto:${esc(site.email)}">Open in email ${arrow}</a><button type="button" class="btn line" data-copy>Copy the brief</button></p><p role="status" data-said></p></form></div></section>${foot()}`;

const block = {
  text: b => `<div class="cols"><h2>${esc(b.title || '')}</h2><div class="prose">${paras(b.body)}</div></div>`,
  image: b => `<figure class="shot"><span ${b.zoom ? 'class="scroll" tabindex="0" role="region" aria-label="Scrollable image"' : ''} style="background:${b.color || 'none'}">${picture(b)}</span>${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>`,
  grid: b => `<div class="sheet">${(run => b.items.map((i, n) => { const last = !b.items[n + 1] || b.items[n + 1].wide; const wide = i.wide || (last && run % 2 === 0); run = wide ? 0 : run + 1; return { ...i, wide }; }))(0).map(i => `<img class="${i.wide ? 'wide' : ''}" src="${img(i.src)}" alt="${esc(i.alt || '')}" loading="lazy" decoding="async">`).join('')}</div>`,
  gallery: b => `<div class="gallery">${b.items.map(i => `<figure>${picture(i)}${i.caption ? `<figcaption>${esc(i.caption)}</figcaption>` : ''}</figure>`).join('')}</div>`,
  video: b => /^https?:/.test(b.src)
    ? `<figure class="video"><iframe src="${esc(b.src.replace(/^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+).*/, 'https://www.youtube-nocookie.com/embed/$1').replace(/^https?:\/\/(?:www\.)?vimeo\.com\/(\d+).*/, 'https://player.vimeo.com/video/$1'))}" title="${esc(b.title || 'Video')}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></figure>`
    : `<figure class="video"><video src="${img(b.src)}" ${b.poster ? `poster="${img(b.poster)}"` : ''} ${b.loop ? 'autoplay muted loop' : ''} controls playsinline preload="metadata"></video></figure>`,
  split: b => `<div class="split">${b.items.map(i => `<div><h2>${esc(i.title)}</h2>${paras(i.body)}</div>`).join('')}</div>`,
  steps: b => `<div><h2>${esc(b.title)}</h2><ol class="steps">${b.items.map(i => `<li><b>${esc(i.title)}</b><span>${esc(i.body)}</span></li>`).join('')}</ol></div>`,
  list: b => `<div class="cols"><h2>${esc(b.title)}</h2><ul class="points">${b.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`,
  takeapart: b => `<div class="cols apart" data-apart><div><h2>${esc(b.title)}</h2><p>${esc(b.body)}</p><label for="apart">Distance between pieces<input type="range" id="apart" min="0" max="100" value="0"></label></div><svg viewBox="0 0 540 540" role="img" aria-label="The Haropis mark, separating into eight pieces"><rect class="gap" x="251" y="230" width="38" height="38"/><g>${pieces('mark')}</g></svg></div>`,
  colorways: b => `<div><h2>${esc(b.title)}</h2><div class="ways">${[['#111014', '#fff'], ['#fff', '#111014'], ['#2348ff', '#fff'], ['#f0402a', '#fff'], ['#ff9ccf', '#111014'], ['#111014', '#ffc800']].map(([bg, f]) => `<span style="background:${bg}">${figure('mark', { fill: f })}</span>`).join('')}</div></div>`,
  poses: b => `<div><div class="cols"><h2>${esc(b.title)}</h2><div class="prose">${paras(b.body)}</div></div><ul class="ways named">${site.disciplines.map(d => `<li><span style="background:${d.color}">${figure(d.id)}</span>${esc(d.name)}</li>`).join('')}</ul></div>`,
};

const project = (p, i) => { const rest = [...projects.slice(i + 1), ...projects.slice(0, i)], next = rest.find(q => !q.placeholder) || rest[0];
  return `${head('', p.color)}<article class="${dark(p.color) ? 'night' : ''}"><section class="band ph" style="--field:${p.color}"><div class="in"><div><h1>${esc(p.title)}</h1><p class="big">${esc(p.summary)}</p></div>
  <dl>${Object.entries({ Discipline: names(p), ...p.facts, ...(p.year ? { Year: p.year } : {}) }).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <div class="lead-art ${p.cover?.items ? '' : p.cover ? 'has-img' : ''}">${cover(p)}</div>${(p.links || []).map(l => `<p class="acts"><a class="btn" href="${esc(l.url)}">${esc(l.label)} ${arrow}</a></p>`).join('')}</div></section>
  <section class="band"><div class="in blocks">${p.blocks.map(b => { if (!block[b.type]) throw new Error(`${p.slug}: unknown block "${b.type}"`); return block[b.type](b); }).join('')}</div></section></article>
  <a class="band next" href="${to(`work/${next.slug}/`)}" style="--field:${next.color}" data-dark="${dark(next.color)}"><span class="in"><i>Next project</i><b>${esc(next.title)}</b>${arrow}</span></a>${foot()}`; };

const lost = () => `${head('', '#ff6a48')}<section class="band lost"><div class="in"><h1>This page isn't here</h1><p class="big">The link may be old, or the project may have moved.</p><p class="acts"><a class="btn" href="${to('work/')}">See all work ${arrow}</a></p></div></section>${foot()}`;

/* Output */

const pages = [['', site.name, home], ['work/', 'Work', work], ['about/', 'About', about], ['contact/', 'Contact', contact],
  ...projects.map((p, i) => [`work/${p.slug}/`, p.title, () => project(p, i), p.summary])];
const base = (site.url || '').replace(/\/?$/, '/');
const doc = (path, title, body, desc = site.description, extra = '') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(path ? `${title} | ${site.name}` : `${site.name}, designer in Lagos`)}</title>
${extra}<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(path ? title : site.name)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
${site.url ? `<link rel="canonical" href="${base}${path}"><meta property="og:url" content="${base}${path}"><meta property="og:image" content="${base}og.png"><meta name="twitter:card" content="summary_large_image">\n` : ''}<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${root}fonts/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}style.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${body}
<script type="module" src="${root}site.js"></script>
</body>
</html>
`;
const write = (f, s) => { const u = new URL(`${out}/${f}`, import.meta.url); mkdirSync(new URL('.', u), { recursive: true }); writeFileSync(u, s); };

rmSync(new URL(out, import.meta.url), { recursive: true, force: true });
cpSync(new URL('public', import.meta.url), new URL(out, import.meta.url), { recursive: true });
for (const f of ['style.css', 'site.js', 'shapes.js']) write(f, read('src/' + f));
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 540"><rect width="540" height="540" fill="#ffc800"/>${pieces('mark')}</svg>`);

if (single) {
  const body = pages.map(([path, title, fn], i) => `<main data-page="${path.replace(/^work\/(?=.)/, '').replace(/\/$/, '') || 'home'}" data-title="${esc(title)}"${i ? ' hidden' : ''}>${fn()}</main>`).join('\n');
  write('index.html', doc('', site.name, body, site.description, '<meta name="claude:search" content="Portfolio website draft for a multidisciplinary designer. Visitors pick a discipline and watch eight logo pieces rearrange into a picture for it, then browse projects, case studies, an about page and a contact brief builder. Bold flat colour, heavy wide lettering, geometric octagons and bars.">\n').replace('<a class="skip" href="#main">Skip to content</a>\n', ''));
} else {
  for (const [path, title, fn, desc] of pages) { root = '../'.repeat(path.split('/').length - 1) || './'; write(path + 'index.html', doc(path, title, `<main id="main">${fn()}</main>`, desc)); }
  root = site.url ? new URL(base).pathname : '/';
  write('404.html', doc('404', 'Page not found', `<main id="main">${lost()}</main>`));
  write('.nojekyll', '');
  if (site.url) { write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(([p]) => `<url><loc>${base}${p}</loc></url>`).join('')}</urlset>\n`); write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`); }
}
console.log(`${pages.length} pages written to ${out}/`);
