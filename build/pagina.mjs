// El molde de todas las páginas: <head>, cabecera, menú y scripts.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { at, DIST, site, L } from './sitio.mjs';
import { esc } from './texto.mjs';

// en la Action de meowrhino/maryleranch se publica en github.io/<repo>/, sin indexar
export const ghPages = !!process.env.GITHUB_ACTIONS;
export const BASE = ghPages ? `/${process.env.GITHUB_REPOSITORY.split('/')[1]}/` : '/';
export const noindex = !site.url || ghPages;
const hashes = new Map();
const hash = (f) => hashes.get(f) ?? hashes.set(f, crypto.createHash('md5').update(fs.readFileSync(at(f))).digest('hex').slice(0, 8)).get(f);
const v = (f) => `${f}?v=${hash(f)}`;
export const langPath = (lang) => (lang === site.lang ? '' : `${lang}/`);
const langLabel = (l) => (l === 'ca' ? 'cat' : l);
export const pages = []; // para el sitemap

function cursor(color) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M5 2v17l4.2-4 2.9 6.6 2.6-1.1-2.9-6.5H17z' fill='${color}' stroke='white' stroke-width='1.2' stroke-linejoin='round'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 5 2, auto`;
}
const favicon = (color, ch = '✦') =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text x='50' y='78' font-size='90' text-anchor='middle' fill='${color}'>${ch}</text></svg>`)}`;

// Antes de pintar: .js, el tema guardado y, si se llega desde otra página de la web
// (o con atrás), la página nace tapada para que la transición la destape
// (js/transicion.js; es el trozo de la casa, el de almarbra). Y el color del apagón
// (js/apagon.js), para que la rejilla que la tapa sea del mismo que la de la página de antes.
const HEAD = `{const html=document.documentElement;html.classList.add('js');
try{const t=localStorage.getItem('theme');if(t)html.dataset.theme=t}catch{}
let back=false;
try{const d=JSON.parse(sessionStorage.getItem('transicion'));
back=!d&&performance.getEntriesByType('navigation')[0]?.type==='back_forward';
if(back||d)html.classList.add('tapada');if(d?.carga)html.style.setProperty('--carga',d.carga)}catch{}
window.revelada='onpagereveal' in window?new Promise((done)=>addEventListener('pagereveal',(e)=>{
const vt=e.viewTransition;
if(vt&&back&&html.classList.contains('tapada')){html.classList.add('tapando');done(vt)}
else{vt?.ready.catch(()=>{});vt?.skipTransition();done(null)}},{once:true})):Promise.resolve(null);}`;

function write(file, html) {
  fs.mkdirSync(path.dirname(path.join(DIST, file)), { recursive: true });
  fs.writeFileSync(path.join(DIST, file), html);
}

// `root` y `file`, para una página que se sirve en cualquier dirección (el 404):
// sus enlaces, desde la raíz de la web, y no relativos
export function page({ lang, url, cls, title, description, color = site.color, og, body, hidden = false, oneLang = false, root, file }) {
  const depth = (langPath(lang) + url).split('/').filter(Boolean).length;
  const rel = root ?? ('../'.repeat(depth) || './');
  // una página sin idiomas (el blog): los idiomas de arriba llevan a la portada de cada uno
  const here = (l) => rel + langPath(l) + (oneLang ? '' : url);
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
${oneLang ? '' : site.langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(l)}">`).join('\n')}`}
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
<span class="n-mid">
<a class="n-about" href="${rel}${langPath(lang)}about/">${t('about')}</a>
<a class="n-contact" href="${rel}${langPath(lang)}contact/">${t('contact')}</a>
${site.shop ? `<a class="n-shop" href="${esc(site.shop)}" target="_blank" rel="noopener">${t('shop')}</a>` : ''}
</span>
<a class="n-blog" href="${rel}blog/">${t('blog')}</a>
</nav>
<script src="${rel}${v('js/apagon.js')}" defer></script>
<script src="${rel}${v('js/transicion.js')}" defer></script>
<script src="${rel}${v('js/main.js')}" defer></script>
</body>
</html>
`;
  write(file ?? `${langPath(lang)}${url}index.html`, html);
}

export const contactHtml = (lang) => `<address class="contact">
<h2>${esc(L(site.menu.contact, lang))}</h2>
${site.email ? `<a href="mailto:${esc(site.email)}">mail</a>` : ''}
${site.instagram ? `<a href="https://www.instagram.com/${esc(site.instagram)}/" target="_blank" rel="noopener">IG</a>` : ''}
</address>`;
