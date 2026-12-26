// Builds the site into dist/. No packages to install: `node build.mjs`.
//   node build.mjs            the real site, one page per project
//   node build.mjs --single   one self-contained page in preview/, for sharing drafts
import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';

const single = process.argv.includes('--single');
const out = single ? 'preview' : 'dist';
const read = f => readFileSync(new URL(f, import.meta.url), 'utf8');
const json = f => { try { return JSON.parse(read(f)); } catch (e) { throw new Error(`${f}: ${e.message}`); } };
const warn = m => console.warn('Note: ' + m);
const hex = (c, fallback) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : fallback;
const web = u => /^https?:\/\//i.test(u || '') ? u : '';
const [site, homeText, aboutText, contactText, servicesText] = ['settings', 'home', 'about', 'contact', 'services'].map(f => json(`content/${f}.json`));
site.accent = hex(site.accent, '#121316');
for (const [k, c] of [['red', '#e5352b'], ['green', '#12a150'], ['blue', '#2f62f0']]) site[k] = hex(site[k], c);

rmSync(new URL(out, import.meta.url), { recursive: true, force: true });
cpSync(new URL('public', import.meta.url), new URL(out, import.meta.url), { recursive: true });
// The illustrations take the three brand colours from the settings.
writeFileSync(new URL(`${out}/shapes.js`, import.meta.url), read('src/shapes.js').replace(/(RED|GREEN|BLUE) = '#[0-9a-f]{6}'/g, (_, k) => `${k} = '${site[k.toLowerCase()].toLowerCase()}'`));
const { drawing, picture: scene, poses } = await import(`./${out}/shapes.js`);
site.socials = (site.socials || []).filter(s => s.label && web(s.url));
site.disciplines = json('content/disciplines.json').items.filter(d => d.id && d.name)
  .map(d => ({ ...d, id: d.id.toLowerCase().replace(/[^a-z0-9]+/g, '-'), picture: poses[d.picture] ? d.picture : 'brand', color: hex(d.color, site.accent), lead: ['red', 'green', 'blue'].includes(d.lead) ? d.lead : 'red', services: d.services || [], fit: d.fit || [] }));
const disc = Object.fromEntries(site.disciplines.map(d => [d.id, d]));
const projects = readdirSync(new URL('content/projects', import.meta.url)).filter(f => f.endsWith('.json'))
  .map(f => ({ ...json('content/projects/' + f), slug: f.slice(0, -5) }))
  .filter(p => p.show && p.title)
  .sort((a, b) => (a.order ?? 1e9) - (b.order ?? 1e9) || a.title.localeCompare(b.title));
const dark = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 120; };
const tone = (c, lead) => `--field:${c};--on:${dark(c) ? '#ffffff' : '#121316'}${lead ? `;--hot:var(--${lead})` : ''}`;
const paras = s => String(s ?? '').split(/\n\n+/).map(t => `<p>${esc(t)}</p>`).join('');
const arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>';

let root = './';
const to = (path, filter) => single
  ? '#' + (filter ? 'work-' + filter : path.replace(/^work\/(?=.)/, '').replace(/\/$/, '') || 'home')
  : root + path + (filter ? '#' + filter : '');
const img = src => {
  if (/^https:/.test(src)) return esc(src);
  const f = String(src).replace(/^\/?(images\/)?/, '');
  if (!existsSync(new URL('public/images/' + f, import.meta.url))) warn(`image not found: ${f}`);
  return root + 'images/' + f.split('/').map(encodeURIComponent).join('/');
};
const picture = (i, extra = '') => `<img src="${img(i.src)}" alt="${esc(i.alt || '')}" loading="lazy" decoding="async" ${extra}>`;

/* Covers */

const figure = name => `<img class="fig" src="${root}art/${name}.svg" alt="" width="600" height="600" loading="lazy" decoding="async">`;
const toy = (name, id) => `<svg class="toy" data-toy data-pose="${name}" viewBox="0 0 600 600" aria-hidden="true">${drawing(name, { every: true, id })}</svg>`;
const cover = p => {
  const { layout, images, alt } = p.cover;
  if (!images.length) return `<div class="art lettering"><b>${esc(p.title)}</b></div>`;
  if (['wall', 'wall16', 'stack'].includes(layout)) {
    const list = layout === 'stack' ? images : Array.from({ length: 15 }, (_, i) => images[(i + Math.floor(i / 5) * 2) % images.length]);
    return `<div class="art ${layout}" role="img" aria-label="${esc(alt)}"><div>${list.map(s => `<img src="${img(s)}" alt="" decoding="async">`).join('')}</div></div>`;
  }
  return `<img class="art ${layout === 'fit' ? 'contain' : ''}" src="${img(images[0])}" alt="${esc(alt)}" decoding="async">`;
};

/* Shared pieces of page */

const menu = [['work/', 'Work'], ['services/', 'Services'], ['about/', 'Studio']];
const names = p => p.disciplines.map(d => disc[d].name).join(', ');
const tile = p => `<a class="tile" href="${to(`work/${p.slug}/`)}" data-d="${p.disciplines.join(' ')}">
  <span class="frame" style="background:${p.color}">${cover(p)}</span>
  <span class="cap"><b>${esc(p.title)}</b><i>${esc(names(p))}</i></span><span class="sum">${esc(p.summary)}</span></a>`;
const startButton = (need = '') => `<a class="btn" href="${to('contact/')}" data-start="${need}">${esc(homeText.askButton)} ${arrow}</a>`;
const contactBand = (need = '') => `<section class="band ask"><div class="in"><h2>${esc(homeText.askHeading)}</h2>
  <p>${esc(homeText.askText)}</p>
  <p class="acts">${startButton(need)}<a class="mail" href="mailto:${esc(site.email)}">${esc(site.email)}</a></p></div>${emblem('crop')}</section>`;
const mark = 'M0 0H140V260L0 411ZM419 0H590L140 488V750H0V452ZM625 0H675V740L534 600V440H226L351 300H534V98ZM190 466H361L647 750H473Z';
const emblem = (cls = '') => site.logo ? `<img class="${cls}" src="${img(site.logo)}" alt="">` : `<svg class="${cls}" viewBox="0 0 675 750" aria-hidden="true"><path d="${mark}" fill="currentColor"/></svg>`;
const logo = () => emblem() + `<span>${esc(site.name)}</span>`;
const links = current => menu.map(([u, l]) => `<a href="${to(u)}"${current === u ? ' aria-current="page"' : ''}>${l}</a>`).join('')
  + `<a class="start" href="${to('contact/')}"${current === 'contact/' ? ' aria-current="page"' : ''}>${esc(homeText.askButton)}</a>`;
const head = (current, field, lead) => `<header class="band top field" ${field ? `style="${tone(field, lead)}"` : ''}><nav class="in" aria-label="Main"><a class="home" href="${to('')}">${logo()}</a>
  <span class="links">${links(current)}</span>
  <details class="menu"><summary aria-label="Menu"><i></i></summary><div>${links(current)}</div></details></nav></header>`;
const foot = () => `<footer class="band foot"><div class="in"><div>${emblem('big')}<b>${esc(site.name)}</b><p>${site.founder ? `Founded by ${esc(site.founder)}<br>` : ''}${esc(site.location)}</p></div>
  <ul>${[...menu, ['contact/', 'Contact']].map(([u, l]) => `<li><a href="${to(u)}">${l}</a></li>`).join('')}</ul>
  <ul>${site.disciplines.map(d => `<li><a href="${to(`services/${d.id}/`)}">${esc(d.name)}</a></li>`).join('')}</ul>
  <ul>${site.socials.map(s => `<li><a href="${esc(s.url)}" rel="me">${esc(s.label)}</a></li>`).join('')}</ul></div></footer>`;

/* Pages */

const portrait = (extra = '') => aboutText.portrait ? `<img src="${img(aboutText.portrait)}" alt="${esc(aboutText.portraitAlt)}" ${extra}>` : '';
const pick = (d, i, on) => `<button type="button" data-id="${d.id}" data-pose="${d.picture}" data-tone="${tone(d.color, d.lead)}" data-makes="${esc(d.makes)}" data-name="${esc(d.name)}" data-text="${esc(d.text)}" aria-pressed="${on}">${esc(d.name)}</button>`;
const home = () => `${head('', '')}
<section class="band hero field" data-hero><div class="in">
  <div class="say"><h1><span class="unseen">${esc(site.name)} ${esc(homeText.verb)} ${site.disciplines.map(d => esc(d.makes)).join(', ')}</span><span aria-hidden="true">${esc(site.name)}</span><span class="niche" aria-hidden="true">${esc(homeText.verb)} <b data-word>${esc(site.disciplines[0].makes)}</b><i class="dot"></i></span></h1>
    <p class="line" data-line>${esc(site.disciplines[0].text)}</p>
    <p class="acts"><a class="btn" href="${to('work/')}">${esc(homeText.button)} ${arrow}</a><a class="more" href="${to('services/')}">Our services</a></p></div>
  <div class="stage">${toy(site.disciplines[0].picture, 'h')}</div>
  <div class="pick" role="group" aria-label="Choose a discipline">${site.disciplines.map((d, i) => pick(d, i, !i)).join('')}<button type="button" class="hold" data-hold aria-label="Pause the animation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h2.5v14H7zM14.5 5H17v14h-2.5z"/></svg></button></div>
</div></section>
<section class="band"><div class="in"><div class="lead"><h2>${esc(homeText.workHeading)}</h2><a class="more" href="${to('work/')}">All projects ${arrow}</a></div>
  <div class="tiles mixed">${projects.filter(p => p.featured).map(tile).join('')}</div></div></section>
<section class="does"><h2 class="band">${esc(homeText.servicesHeading)}</h2>${rows()}</section>
<section class="band who"><div class="in">${portrait('loading="lazy"')}
  <div><h2>${esc(homeText.introHeading)}</h2>${paras(homeText.introText)}<p class="acts"><a class="btn" href="${to('about/')}">About the studio ${arrow}</a></p></div></div></section>
${contactBand()}${foot()}`;

const rows = () => site.disciplines.map(d => `<a class="band do" style="--hot:var(--${d.lead})" href="${to(`services/${d.id}/`)}"><span class="in">${figure(d.picture)}<b>${esc(d.name)}</b><span>${d.services.map(esc).join(', ')}</span>${arrow}</span></a>`).join('');
const steps = (title, items) => `<div><h2>${esc(title)}</h2><ol class="steps">${(items || []).map(i => `<li><b>${esc(i.title)}</b><span>${esc(i.body)}</span></li>`).join('')}</ol></div>`;
const method = () => `<section class="band"><div class="in">${steps(servicesText.stepsHeading, servicesText.steps)}</div></section>`;

const services = () => `${head('services/', site.accent)}<section class="band intro field" style="${tone(site.accent)}"><div class="in"><h1>${esc(servicesText.heading)}</h1><p class="big">${esc(servicesText.intro)}</p></div></section>
<section class="does">${rows()}</section>${method()}${contactBand()}${foot()}`;

const service = (d, i) => { const next = site.disciplines[(i + 1) % site.disciplines.length], seen = projects.filter(p => p.disciplines.includes(d.id)).slice(0, 4);
  return `${head('services/', d.color, d.lead)}<section class="band servicepage field" style="${tone(d.color, d.lead)}"><div class="in"><div><p class="kind"><a href="${to('services/')}">Services</a> <span aria-hidden="true">/</span> ${esc(d.name)}</p><h1>${esc(d.heading || d.name)}</h1><p class="big">${esc(d.about || d.text)}</p>
  <p class="acts">${startButton(d.id)}${seen.length ? `<a class="more" href="${to('work/', d.id)}">See the work</a>` : ''}</p></div><div class="stage">${figure(d.picture)}</div></div></section>
<section class="band"><div class="in pair"><div><h2>${esc(servicesText.getHeading)}</h2><ul class="points">${d.services.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
  ${d.fit.length ? `<div><h2>${esc(servicesText.fitHeading)}</h2><ul class="points">${d.fit.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}</div></section>
${seen.length ? `<section class="band"><div class="in"><div class="lead"><h2>${esc(servicesText.workHeading)}</h2><a class="more" href="${to('work/', d.id)}">All ${esc(d.name.replace(/^[A-Z][a-z]/, m => m.toLowerCase()))} work ${arrow}</a></div><div class="tiles">${seen.map(tile).join('')}</div></div></section>` : ''}
${method()}<a class="band next field" href="${to(`services/${next.id}/`)}" style="${tone(next.color, next.lead)}"><span class="in"><i>Next service</i><b>${esc(next.name)}</b>${arrow}</span></a>${contactBand(d.id)}${foot()}`; };

const work = () => { const used = site.disciplines.filter(d => projects.some(p => p.disciplines.includes(d.id)));
  const every = { id: '', name: 'All work', picture: site.disciplines[0].picture, color: site.accent, lead: 'red', makes: '', text: homeText.workText || '' };
  return `${head('work/', '')}<div class="workpage"><section class="band hero short field" data-work><div class="in">
  <div class="say"><h1 data-word>${every.name}</h1><p class="line" data-line>${esc(every.text)}</p></div>
  <div class="stage">${toy(every.picture, 'w')}</div>
  <div class="pick" role="group" aria-label="Filter by discipline">${[every, ...used].map((d, i) => pick(d, i, !i)).join('')}</div></div></section>
<section class="band"><div class="in"><p class="count" role="status" data-count></p>
  <div class="tiles" data-list>${projects.map(tile).join('')}</div></div></section></div>${contactBand()}${foot()}`; };

const about = () => `${head('about/', site.accent)}<section class="band aboutpage field" style="${tone(site.accent)}"><div class="in"><div><h1>${esc(aboutText.heading)}</h1><p class="big">${esc(aboutText.intro)}</p>${web(site.resume) || site.resume?.startsWith('/images/') ? `<p class="acts"><a class="btn" href="${web(site.resume) ? esc(site.resume) : img(site.resume)}">Download my resume ${arrow}</a></p>` : ''}</div>
  ${portrait()}</div></section>
<section class="band"><div class="in cols"><h2>${esc(aboutText.howHeading)}</h2><div class="prose">${paras(aboutText.howText)}</div></div></section>
<section class="band"><div class="in cols"><h2>${esc(aboutText.jobsHeading)}</h2><ol class="jobs">${(aboutText.jobs || []).map(j => `<li><span>${esc(j.when)}</span><b>${esc(j.role)}</b><i>${esc(j.where)}</i></li>`).join('')}</ol></div></section>
<section class="band"><div class="in cols"><h2>${esc(aboutText.toolsHeading)}</h2><ul class="chips">${(aboutText.tools || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div></section>${contactBand()}${foot()}`;

const reach = () => {
  const call = String(site.phone || '').replace(/[^\d+]/g, ''), chat = String(site.whatsapp || '').replace(/\D/g, '');
  return (call ? `<p><a class="mail" href="tel:${call}">${esc(site.phone)}</a></p>` : '') + (chat ? `<p><a class="mail" href="https://wa.me/${chat}">WhatsApp</a></p>` : '');
};
const contact = () => `${head('contact/', site.accent)}<section class="band contactpage field" style="${tone(site.accent)}"><div class="in"><div><h1>${esc(contactText.heading)}</h1><p class="big">${esc(contactText.intro)}</p>
  <p><a class="mail" href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>${reach()}<ul class="soc">${site.socials.map(s => `<li><a href="${esc(s.url)}">${esc(s.label)}</a></li>`).join('')}</ul></div>
  <form class="sheetform" data-brief data-to="${esc(site.email)}"><fieldset><legend>What do you need?</legend><div class="opts">${site.disciplines.map(d => `<label><input type="checkbox" id="need-${d.id}" name="need" value="${esc(d.name)}"><span>${esc(d.name)}</span></label>`).join('')}</div></fieldset>
  <label for="who">Your name<input id="who" name="who" autocomplete="name"></label>
  <label for="when">When do you need it?<select id="when" name="when">${(contactText.timings || []).map(t => `<option>${esc(t)}</option>`).join('')}</select></label>
  <label for="about">About the project<textarea id="about" name="about" rows="5"></textarea></label>
  <p class="acts"><a class="btn" data-send href="mailto:${esc(site.email)}">Open in email ${arrow}</a><button type="button" class="btn line" data-copy>Copy the brief</button></p><p role="status" data-said></p></form></div></section>${foot()}`;

const block = {
  text: b => `<div class="cols"><h2>${esc(b.title)}</h2><div class="prose">${paras(b.body)}</div></div>`,
  image: b => !b.src ? '' : `<figure class="shot"><span ${b.zoom ? 'class="scroll" tabindex="0" role="region" aria-label="Scrollable image"' : ''} style="background:${hex(b.color, 'none')}">${picture(b)}</span>${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ''}</figure>`,
  grid: b => `<div class="sheet">${(run => b.items.map((i, n) => { const last = !b.items[n + 1] || b.items[n + 1].wide; const wide = i.wide || (last && run % 2 === 0); run = wide ? 0 : run + 1; return { ...i, wide }; }))(0).map(i => `<img class="${i.wide ? 'wide' : ''}" src="${img(i.src)}" alt="${esc(i.alt || '')}" loading="lazy" decoding="async">`).join('')}</div>`,
  gallery: b => `<div class="gallery">${b.items.map(i => `<figure>${picture(i)}${i.caption ? `<figcaption>${esc(i.caption)}</figcaption>` : ''}</figure>`).join('')}</div>`,
  video: b => {
    const link = web(b.url).replace(/^https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+).*/, 'https://www.youtube-nocookie.com/embed/$1').replace(/^https?:\/\/(?:www\.)?vimeo\.com\/(\d+).*/, 'https://player.vimeo.com/video/$1');
    if (link) return `<figure class="video"><iframe src="${esc(link)}" title="${esc(b.title || 'Video')}" allow="fullscreen; picture-in-picture" allowfullscreen loading="lazy"></iframe></figure>`;
    return b.file ? `<figure class="video"><video src="${img(b.file)}" ${b.poster ? `poster="${img(b.poster)}"` : ''} ${b.loop ? 'autoplay muted loop' : ''} controls playsinline preload="metadata" aria-label="${esc(b.title || 'Video')}"></video></figure>` : '';
  },
  split: b => `<div class="split">${(b.items || []).map(i => `<div><h2>${esc(i.title)}</h2>${paras(i.body)}</div>`).join('')}</div>`,
  steps: b => steps(b.title, b.items),
  list: b => `<div class="cols"><h2>${esc(b.title)}</h2><ul class="points">${(b.items || []).map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`,
};

// Entries come from the editor at /admin, so a gap in one never stops the whole site from publishing.
for (const p of projects) {
  p.disciplines = [p.disciplines || []].flat().filter(d => disc[d] || warn(`${p.slug}: there is no "${d}" discipline`));
  p.color = hex(p.color, '#eceded');
  p.tone = disc[p.disciplines[0]]?.color || site.accent;
  p.lead = disc[p.disciplines[0]]?.lead;
  p.cover = { layout: 'fill', ...p.cover };
  p.cover.images = [p.cover.images || []].flat().filter(Boolean);
  p.links = (p.links || []).filter(l => l.label && web(l.url));
  p.blocks = (p.blocks || []).filter(b => block[b.type] || warn(`${p.slug}: unknown section "${b.type}"`));
  for (const b of p.blocks) if (b.type === 'grid' || b.type === 'gallery') b.items = (b.items || []).filter(i => i.src);
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const project = (p, i) => { const next = projects[(i + 1) % projects.length];
  return `${head('', p.tone, p.lead)}<article><section class="band ph field" style="${tone(p.tone, p.lead)}"><div class="in"><div><h1>${esc(p.title)}</h1><p class="big">${esc(p.summary)}</p></div>
  <dl>${Object.entries({ Discipline: names(p), ...p.facts, Year: p.year }).filter(([, v]) => v).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <div class="lead-art ${p.cover.images.length === 1 ? 'has-img' : ''}" style="background:${p.color}">${cover(p)}</div>${p.links.map(l => `<p class="acts"><a class="btn" href="${esc(l.url)}">${esc(l.label)} ${arrow}</a></p>`).join('')}</div></section>
  <section class="band"><div class="in blocks">${p.blocks.map(b => block[b.type](b)).join('')}</div></section></article>
  <a class="band next field" href="${to(`work/${next.slug}/`)}" style="${tone(next.tone, next.lead)}"><span class="in"><i>Next project</i><b>${esc(next.title)}</b>${arrow}</span></a>${foot()}`; };

const lost = () => `${head('', site.accent)}<section class="band lost field" style="${tone(site.accent)}"><div class="in"><h1>This page isn't here</h1><p class="big">The link may be old, or the project may have moved.</p><p class="acts"><a class="btn" href="${to('work/')}">See all work ${arrow}</a></p></div></section>${foot()}`;

/* Output */

const pages = [['', site.name, home], ['work/', 'Work', work], ['services/', 'Services', services], ...site.disciplines.map((d, i) => [`services/${d.id}/`, d.name, () => service(d, i), d.about || d.text]), ['about/', 'Studio', about], ['contact/', 'Contact', contact],
  ...projects.map((p, i) => [`work/${p.slug}/`, p.title, () => project(p, i), p.summary])];
const base = (site.url || '').replace(/\/?$/, '/');
const doc = (path, title, body, desc = site.description, extra = '') => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${esc(path ? `${title} | ${site.name}` : [site.name, site.tagline].filter(Boolean).join(', '))}</title>
${extra}<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(path ? title : site.name)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
${site.url ? `<link rel="canonical" href="${base}${path}"><meta property="og:url" content="${base}${path}"><meta property="og:image" content="${new URL(img(site.shareImage || '/images/share.png').replace(/^[./]*/, ''), base)}"><meta name="twitter:card" content="summary_large_image">\n` : ''}<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="preload" href="${root}fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}style.css">
<style>:root{${tone(site.accent)};--red:${site.red};--green:${site.green};--blue:${site.blue}}</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${body}
<script type="module" src="${root}site.js"></script>
</body>
</html>
`;
const write = (f, s) => { const u = new URL(`${out}/${f}`, import.meta.url); mkdirSync(new URL('.', u), { recursive: true }); writeFileSync(u, s); };

for (const f of ['style.css', 'site.js']) write(f, read('src/' + f));
for (const name of Object.keys(poses)) write(`art/${name}.svg`, scene(name));
write('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${site.accent}"/><path transform="translate(7.4 6.5) scale(.0254)" d="${mark}" fill="#ffffff"/></svg>`);

if (single) {
  const body = pages.map(([path, title, fn], i) => `<main data-page="${path.replace(/^work\/(?=.)/, '').replace(/\/$/, '') || 'home'}" data-title="${esc(title)}"${i ? ' hidden' : ''}>${fn()}</main>`).join('\n');
  write('index.html', doc('', site.name, body, site.description, '<meta name="claude:search" content="Website draft for The Design Guild, a design studio. Visitors pick a discipline and watch one illustration melt into the next, then browse projects, case studies, an about page and a contact brief builder. Near-black grounds with red, green and blue accents, detailed product illustrations, a typed headline and strong grotesque lettering.">\n').replace('<a class="skip" href="#main">Skip to content</a>\n', ''));
} else {
  for (const [path, title, fn, desc] of pages) { root = '../'.repeat(path.split('/').length - 1) || './'; write(path + 'index.html', doc(path, title, `<main id="main">${fn()}</main>`, desc)); }
  root = site.url ? new URL(base).pathname : '/';
  write('404.html', doc('404', 'Page not found', `<main id="main">${lost()}</main>`));
  write('.nojekyll', '');
  if (site.url) { write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(([p]) => `<url><loc>${base}${p}</loc></url>`).join('')}</urlset>\n`); write('robots.txt', `User-agent: *\nDisallow: /admin/\nSitemap: ${base}sitemap.xml\n`); }
}
console.log(`${pages.length} pages written to ${out}/`);
