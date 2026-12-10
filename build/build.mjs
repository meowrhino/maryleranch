// Lee data/ y projects/, valida y escribe dist/ (HTML con el contenido dentro).
// `npm run build`. En dist/ no se edita nada: se borra y se rehace cada vez.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { braille } from './braille.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const at = (...p) => path.join(ROOT, ...p);

// ── leer y validar ──────────────────────────────────────────────────────────
const errors = [];
function readJSON(file) {
  if (!fs.existsSync(at(file))) return errors.push(`✗ falta el archivo ${file}`), null;
  try {
    return JSON.parse(fs.readFileSync(at(file), 'utf8'));
  } catch (e) {
    errors.push(`✗ ${file}: no se puede leer. Casi siempre es una coma o unas comillas (${e.message})`);
    return null;
  }
}
function stop() {
  if (!errors.length) return;
  console.error(errors.join('\n'));
  console.error('\nLa web no se ha generado. Arregla lo de arriba y vuelve a probar.');
  process.exit(1);
}

const site = readJSON('data/site.json');
const about = readJSON('data/about.json');
stop();

const RESERVED = ['proyectos', 'about', 'contact', 'css', 'js', 'og', 'img', ...site.langs];
const projects = [];
for (const slug of site.projects) {
  const file = `projects/${slug}/project.json`;
  if (RESERVED.includes(slug)) errors.push(`✗ el proyecto «${slug}» se llama igual que una página de la web: cámbiale el nombre a la carpeta`);
  const p = readJSON(file);
  if (!p) continue;
  p.slug = slug;
  p.media = {};
  for (const n of new Set([...(p.photos || []), p.cover, p.background].filter(Boolean))) {
    const kind = ['webp', 'webm'].find((ext) => fs.existsSync(at('projects', slug, 'img', `${n}.${ext}`)));
    if (!kind) errors.push(`✗ ${file}: no existe la foto projects/${slug}/img/${n}.webp`);
    p.media[n] = kind;
  }
  if (!p.title) errors.push(`✗ ${file}: falta «title»`);
  projects.push(p);
}
stop();

let sharp = null;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.warn('⚠ sharp no está instalado (npm install): la web sale sin fondos braille ni imágenes para compartir');
}

// ── utilidades ──────────────────────────────────────────────────────────────
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// mini-markdown: **negrita**, *cursiva*, [enlace](url)
const md = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>')
  .replace(/\[(.+?)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
// un campo por idioma: el pedido; si no está, el de la web; si no, el primero que haya
const L = (v, lang) => (v == null || typeof v === 'string' || Array.isArray(v)) ? v : (v[lang] ?? v[site.lang] ?? Object.values(v)[0]);
// un párrafo es un texto, o una lista de líneas (versos)
const paras = (list) => (list || []).map((p) => `<p>${Array.isArray(p) ? p.map(md).join('<br>') : md(p)}</p>`).join('\n');

// azar que no cambia entre visitas: sale del nombre (del proyecto, de la página)
function rng(seed) {
  let a = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Luces de Navidad: el dibujo repartido en capas iguales; cada capa lleva solo
// sus caracteres y el CSS le sube y baja la opacidad a su ritmo.
// pick(fila, columna) dice en qué capa cae cada carácter.
function ascii(text, cls, pick, n = 3) {
  const blank = '⠀';
  const rows = text.replace(/\n+$/, '').split('\n');
  const layers = Array.from({ length: n }, () => rows.map(() => ''));
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    const k = ch === blank || ch === ' ' ? -1 : pick(r, c) % n;
    layers.forEach((l, i) => (l[r] += i === k ? ch : blank));
  }));
  return `<div class="ascii ${cls}" aria-hidden="true">${layers.map((l) => `<pre>${l.join('\n')}</pre>`).join('')}</div>`;
}
const randomPick = (seed) => { const r = rng(seed); return () => Math.floor(r() * 3); };
// olitas: franjas en diagonal, con un poco de ruido en el borde
const wavePick = (seed) => { const r = rng(seed); return (row, col) => Math.floor((row + col * 0.5 + r() * 3) / 6); };

const read = (f) => fs.readFileSync(at(f), 'utf8');
const WINGS = read('assets/ascii/wings.txt').trimEnd().split('\n');
const ORNAMENT = read('assets/ascii/ornament.txt').trimEnd();
const CAT = read('assets/ascii/cat.txt').trimEnd();

function stars(seed, cols = 110, rows = 56) {
  const r = rng(seed), chars = '✦*°,..··';
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => (r() < 0.012 ? chars[Math.floor(r() * chars.length)] : ' ')).join('')).join('\n');
}
// los huecos, en braille vacío: mide siempre lo mismo y las estrellas llenan la pantalla
const starsHtml = (seed) => ascii(stars(seed).replaceAll(' ', '⠀'), 'stars', randomPick(seed));

function wingsHtml() {
  const half = WINGS[0].length / 2;
  const wing = (side, rows) => ascii(rows.join('\n'), `wing wing-${side}`, randomPick(side));
  return `<div class="wings" aria-hidden="true">${wing('l', WINGS.map((r) => r.slice(0, half)))}${wing('r', WINGS.map((r) => r.slice(half)))}</div>`;
}

// ── fotos ───────────────────────────────────────────────────────────────────
const sizes = {};
async function size(p, n) {
  const key = `${p.slug}/${n}`;
  if (!(key in sizes)) {
    sizes[key] = null;
    if (sharp && p.media[n] === 'webp') {
      const m = await sharp(at('projects', p.slug, 'img', `${n}.webp`)).metadata();
      sizes[key] = { w: m.width, h: m.height };
    }
  }
  return sizes[key];
}
// la foto (o el fotograma de un vídeo) que hace de imagen fija
const still = (p, n) => (p.media[n] === 'webm' ? `${n}.poster.webp` : `${n}.webp`);

async function photoBraille(p) {
  const file = at('projects', p.slug, 'img', still(p, p.background || p.cover || ''));
  if (!sharp || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return '';
  const cols = 64, rows = 40;
  const { data } = await sharp(file).resize(cols * 2, rows * 4, { fit: 'cover' }).grayscale().normalise().raw().toBuffer({ resolveWithObject: true });
  return ascii(braille(data, cols * 2, rows * 4), 'bg', wavePick(p.slug));
}

// La galería se coloca sola: tamaños, lado y solapes salen del nombre del
// proyecto, así que cada uno tiene la suya y no cambia entre visitas.
async function gallery(p, rel, from, to) {
  const r = rng(p.slug);
  const out = [];
  for (let i = 0; i < p.photos.length; i++) {
    const n = p.photos[i], s = await size(p, n);
    const landscape = !s || s.w >= s.h;
    // la primera, grande y a la derecha; las demás, de tamaños parecidos, a un lado y al otro
    const w = i === 0 ? 68 : Math.round(landscape ? 50 + r() * 14 : 34 + r() * 10);
    const x = i === 0 ? 1 : (i % 2 ? r() * 0.25 : 0.75 + r() * 0.25);
    const o = i === 0 ? 0 : Math.round(-9 + r() * 12);
    if (i < from || i >= to) continue;
    const src = `${rel}projects/${p.slug}/img/`;
    const media = p.media[n] === 'webm'
      ? `<video src="${src}${n}.webm" autoplay loop muted playsinline${fs.existsSync(at('projects', p.slug, 'img', `${n}.poster.webp`)) ? ` poster="${src}${n}.poster.webp"` : ''}></video>`
      : `<img src="${src}${n}.webp" alt="${esc(p.title)}, ${i + 1}"${s ? ` width="${s.w}" height="${s.h}"` : ''}${i ? ' loading="lazy"' : ''}>`;
    out.push(`<figure style="--w:${w}%;--x:${x.toFixed(2)};--o:${o}vw">${media}</figure>`);
  }
  return out.join('\n');
}

// ── la página ───────────────────────────────────────────────────────────────
const noindex = !site.url || !!process.env.GITHUB_ACTIONS;
const hash = (f) => crypto.createHash('md5').update(fs.readFileSync(at(f))).digest('hex').slice(0, 8);
const v = (f) => `${f}?v=${hash(f)}`;
const langPath = (lang) => (lang === site.lang ? '' : `${lang}/`);
const langLabel = (l) => (l === 'ca' ? 'cat' : l);
const pages = []; // para el sitemap

function cursor(color) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M5 2v17l4.2-4 2.9 6.6 2.6-1.1-2.9-6.5H17z' fill='${color}' stroke='white' stroke-width='1.2' stroke-linejoin='round'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 5 2, auto`;
}
const favicon = (color, ch = '✦') =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text x='50' y='78' font-size='90' text-anchor='middle' fill='${color}'>${ch}</text></svg>`)}`;

// Antes de pintar: .js, el tema guardado y, si se llega desde otra página de la web
// (o con atrás), la página nace tapada para que la transición la destape
// (js/transicion.js; es el trozo de la casa, el de almarbra).
const HEAD = `{const html=document.documentElement;html.classList.add('js');
try{const t=localStorage.getItem('theme');if(t)html.dataset.theme=t}catch{}
let back=false;
try{const d=JSON.parse(sessionStorage.getItem('transicion'));
back=!d&&performance.getEntriesByType('navigation')[0]?.type==='back_forward';
if(back||d)html.classList.add('tapada')}catch{}
window.revelada='onpagereveal' in window?new Promise((done)=>addEventListener('pagereveal',(e)=>{
const vt=e.viewTransition;
if(vt&&back&&html.classList.contains('tapada')){html.classList.add('tapando');done(vt)}
else{vt?.ready.catch(()=>{});vt?.skipTransition();done(null)}},{once:true})):Promise.resolve(null);}`;

function write(file, html) {
  fs.mkdirSync(path.dirname(path.join(DIST, file)), { recursive: true });
  fs.writeFileSync(path.join(DIST, file), html);
}

function page({ lang, url, cls, title, description, color = site.color, og, body, hidden = false }) {
  const depth = (langPath(lang) + url).split('/').filter(Boolean).length;
  const rel = '../'.repeat(depth) || './';
  const here = (l) => rel + langPath(l) + url;
  const abs = (l) => `${site.url}/${langPath(l)}${url}`;
  const t = (k) => esc(L(site.menu[k], lang));
  const fullTitle = title ? `${title} · ${site.title}` : site.title;
  const desc = description || L(site.description, lang);
  const ogUrl = og && site.url ? `${site.url}/og/${og}.jpg` : og ? `${rel}og/${og}.jpg` : '';
  if (!hidden) pages.push({ url, lang });
  const html = `<!doctype html>
<html lang="${lang}" data-theme="${site.theme}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
${noindex || hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(lang)}">
${site.langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(l)}">`).join('\n')}`}
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
${ogUrl ? `<meta property="og:image" content="${ogUrl}">\n<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="${favicon(color)}">
<link rel="preload" href="${rel}fonts/braille.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${rel}${v('css/transicion.css')}">
<link rel="stylesheet" href="${rel}${v('css/style.css')}">
<style>:root{--c:${color}}html{cursor:${cursor(color)}}</style>
<script>${HEAD}</script>
</head>
<body class="${cls}">
<header>
<button type="button" id="theme">light/dark</button>
<span class="langs">${site.langs.map((l) => (l === lang ? `<b>${langLabel(l)}</b>` : `<a href="${here(l)}" hreflang="${l}">${langLabel(l)}</a>`)).join('/')}</span>
</header>
<main>
${body(rel, rel + langPath(lang))}
</main>
<nav>
<a class="n-projects" href="${rel}${langPath(lang)}proyectos/">${t('projects')}</a>
<a class="n-about" href="${rel}${langPath(lang)}about/">${t('about')}</a>
<a class="n-contact" href="${rel}${langPath(lang)}contact/">${t('contact')}</a>
${site.shop ? `<a class="n-shop" href="${esc(site.shop)}" target="_blank" rel="noopener">${t('shop')}</a>` : ''}
</nav>
<script src="${rel}${v('js/transicion.js')}" defer></script>
<script src="${rel}${v('js/main.js')}" defer></script>
</body>
</html>
`;
  write(`${langPath(lang)}${url}index.html`, html);
}

const contactHtml = (lang) => `<address class="contact">
<h2>${esc(L(site.menu.contact, lang))}</h2>
${site.email ? `<a href="mailto:${esc(site.email)}">mail</a>` : ''}
${site.instagram ? `<a href="https://www.instagram.com/${esc(site.instagram)}/" target="_blank" rel="noopener">IG</a>` : ''}
</address>`;

// Las ramas del árbol: dónde cae el título de cada proyecto, en orden.
// «top» en vw (el dibujo mide lo que mide el ancho) y el lado al que se agarra.
const BRANCHES = [
  'left:6.5%;top:7.8vw', 'right:2.2%;top:34.5vw', 'left:4.5%;top:63.3vw', 'right:3.4%;top:86.6vw',
  'left:28.4%;top:112.5vw', 'right:30%;top:14vw', 'left:38%;top:48vw', 'right:22%;top:118vw',
];

// ── construir ───────────────────────────────────────────────────────────────
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
for (const d of ['css', 'js', 'fonts']) fs.cpSync(at(d), path.join(DIST, d), { recursive: true });
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

for (const p of projects) {
  fs.cpSync(at('projects', p.slug, 'img'), path.join(DIST, 'projects', p.slug, 'img'), { recursive: true });
  p.bg = await photoBraille(p);
  if (sharp && p.cover) {
    fs.mkdirSync(path.join(DIST, 'og'), { recursive: true });
    await sharp(at('projects', p.slug, 'img', still(p, p.cover))).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 }).toFile(path.join(DIST, 'og', `${p.slug}.jpg`));
  }
}
const homeOg = sharp && projects[0]?.cover ? projects[0].slug : '';

for (const lang of site.langs) {
  page({ lang, url: '', cls: 'home', og: homeOg, body: () => `${starsHtml('home')}
${wingsHtml()}
<h1>${esc(site.title)}</h1>` });

  page({ lang, url: 'proyectos/', cls: 'projects', title: L(site.menu.projects, lang), og: homeOg, body: (rel, base) => `<h1 class="sr">${esc(L(site.menu.projects, lang))}</h1>
<div class="tree">
${ascii(`${ORNAMENT}\n${ORNAMENT}`, 'ornament', wavePick('tree'))}
<ul>
${projects.map((p, i) => `<li style="${BRANCHES[i % BRANCHES.length]};--c:${p.color || site.color}"><a href="${base}${p.slug}/">${esc(p.title)}</a></li>`).join('\n')}
</ul>
</div>` });

  page({ lang, url: 'about/', cls: 'about', title: L(site.menu.about, lang), og: homeOg, description: L(about.text, lang)?.[0]?.replace(/\*/g, '').slice(0, 160), body: () => `${ascii(CAT, 'cat', randomPick('cat'))}
<h1 class="sr">${esc(site.title)}</h1>
<div class="bio">
${paras(L(about.text, lang))}
</div>
${(about.cv || []).map((s) => `<section class="cv">
<h2>${esc(L(s.title, lang))}</h2>
<ul>
${s.items.map((it) => `<li>${esc(it.date)} | ${md(L(it.text, lang))}</li>`).join('\n')}
</ul>
</section>`).join('\n')}
${contactHtml(lang)}
<p class="firma">web: <a href="https://meowrhino.studio" target="_blank" rel="noopener">meowrhino.studio</a></p>` });

  page({ lang, url: 'contact/', cls: 'contact-page', title: L(site.menu.contact, lang), og: homeOg, body: () => `${starsHtml('contact')}
${wingsHtml()}
${contactHtml(lang)}` });

  for (const p of projects) {
    const text = L(p.text, lang), details = L(p.details, lang), writing = L(p.writing, lang);
    const first = await gallery(p, '{rel}', 0, 1), rest = await gallery(p, '{rel}', 1, Infinity);
    page({ lang, url: `${p.slug}/`, cls: 'project', title: p.title, color: p.color, og: p.cover ? p.slug : '',
      description: L(p.description, lang) || (Array.isArray(text?.[0]) ? text[0].join(' ') : text?.[0] || '').slice(0, 160),
      body: (rel, base) => `${p.bg}
<h1>${esc(p.title)}</h1>
<div class="text">
${paras(text)}
</div>
<div class="gallery">
${first.replaceAll('{rel}', rel)}
</div>
<div class="sheet">
${p.subtitle ? `<h2>${md(L(p.subtitle, lang))}</h2>` : ''}
${details?.length ? `<p>${details.map(md).join('<br>')}</p>` : ''}
${p.credits?.length ? `<p>${p.credits.map((c) => `${esc(L(c.role, lang))}: ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}`).join('<br>')}</p>` : ''}
</div>
<div class="gallery">
${rest.replaceAll('{rel}', rel)}
</div>
${writing?.length ? `<div class="text writing">\n${paras(writing)}\n</div>` : ''}
<a class="back" href="${base}proyectos/">${esc(L(site.menu.back, lang))}</a>` });
  }
}

// una dirección que no existe: 404, no la portada
page({ lang: site.lang, url: '404/', cls: 'contact-page', title: '404', hidden: true, body: () => `${starsHtml('404')}\n<h1>404</h1>` });
fs.writeFileSync(path.join(DIST, '404.html'), fs.readFileSync(path.join(DIST, '404', 'index.html'), 'utf8')
  .replaceAll('"../', `"${process.env.GITHUB_ACTIONS ? '/maryleranch/' : '/'}`));
fs.rmSync(path.join(DIST, '404'), { recursive: true });

if (site.url && !noindex) {
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>${site.url}/${langPath(p.lang)}${p.url}</loc></url>`).join('\n')}
</urlset>
`);
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `Sitemap: ${site.url}/sitemap.xml\n`);
} else {
  fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
}

console.log(`✓ ${pages.length} páginas en dist/ (${projects.length} proyectos, ${site.langs.join(', ')})`);
