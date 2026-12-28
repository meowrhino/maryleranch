// El molde de todas las páginas: <head>, cabecera, menú y scripts.
import { esc } from './texto.mjs';

const langLabel = (l) => (l === 'ca' ? 'cat' : l);
// el botón de claro y oscuro: en claro, la luna; en oscuro, el sol (css/style.css enseña uno)
const ICONS = `<svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M13 1A11 11 0 1 0 23 15 9.5 9.5 0 0 1 13 1z"/><path d="M18.5 2.5l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0l1.6 8.1 4.9-2.6-2.6 4.9L24 12l-8.1 1.6 2.6 4.9-4.9-2.6L12 24l-1.6-8.1-4.9 2.6 2.6-4.9L0 12l8.1-1.6-2.6-4.9 4.9 2.6z"/></svg>`;
const IDIOMA = { es: 'español', en: 'English', ca: 'català' };
const MODO = { es: 'claro u oscuro', en: 'light or dark', ca: 'clar o fosc' };
const svgUrl = (svg) => `data:image/svg+xml,${encodeURIComponent(svg)}`;
const cursor = (color) => `url("${svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24'><path d='M5 2v17l4.2-4 2.9 6.6 2.6-1.1-2.9-6.5H17z' fill='${color}' stroke='white' stroke-width='1.2' stroke-linejoin='round'/></svg>`)}") 5 2, auto`;
// Los puntos de un dibujo braille, en rayitas de un <path>: cada letra son 2×4 puntos, y el
// código dice cuáles lleva
const BIT = [[0, 3], [1, 4], [2, 5], [6, 7]];   // por fila, el de la izquierda y el de la derecha
const puntos = (text) => text.split('\n').flatMap((l, r) => BIT.map((bits, f) => {
  const fila = [...l].flatMap((ch) => bits.map((b) => ch.charCodeAt(0) >> b & 1)).join('');
  return [...fila.matchAll(/1+/g)].map((m) => `M${m.index} ${r * 4 + f}h${m[0].length - 1}`).join('');
})).join('');
// El navicon: la mariposa del loader, punto por punto; con 32 de lado, cada punto cae en un píxel
// de una pantalla retina. Del color del proyecto, aclarado si la pestaña es oscura (como --k); sin
// proyecto, negra o blanca. El aleteo, js/main.js, que cambia scale(1 1)
const favicon = (dibujo, color) => svgUrl(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='-16.675 -2.675 32 32'><style>path{fill:none;stroke:${color || '#000'};stroke-width:1.35;stroke-linecap:square}@media (prefers-color-scheme:dark){path{stroke:${color ? `color-mix(in srgb,${color} 50%,#fff)` : '#fff'}}}</style><path transform='scale(1 1) translate(-14 0)' d='${puntos(dibujo)}'/></svg>`);

// Antes de pintar: .js, el tema guardado y, si se llega desde otra página de la web
// (o con atrás), la página nace tapada para que la transición la destape
// (js/transicion.js; es el trozo de la casa, el de almarbra). Y el color del loader (--carga).
// En la vista previa la página se escribe cuando index.html ya se ha revelado: no hay View
// Transition que esperar.
const headScript = (preview) => `{const html=document.documentElement;html.classList.add('js');
try{const t=localStorage.getItem('theme');if(t)html.dataset.theme=t}catch{}
let back=false;
try{const d=JSON.parse(sessionStorage.getItem('transicion'));
back=!d&&performance.getEntriesByType('navigation')[0]?.type==='back_forward';
if(back||d)html.classList.add('tapada');if(d?.carga)html.style.setProperty('--carga',d.carga)}catch{}
window.revelada=${preview ? 'Promise.resolve(null)' : `'onpagereveal' in window?new Promise((done)=>addEventListener('pagereveal',(e)=>{
const vt=e.viewTransition;
if(vt&&back&&html.classList.contains('tapada')){html.classList.add('tapando');done(vt)}
else{vt?.ready.catch(()=>{});vt?.skipTransition();done(null)}},{once:true})):Promise.resolve(null)`};}`;

/** El HTML de una página. `w` es la web (paginas.mjs) y, de la página:
      lang, url    su idioma y su dirección dentro de él ('about/')
      cls          la clase del <body>
      title, description, color, og    lo suyo; si faltan, lo de la web
      hidden       noindex y fuera del sitemap
      oneLang      una sola página para todos los idiomas (el blog, el 404): lleva dentro la cabecera
                   y el menú de los demás, y js/main.js pone los del último idioma en que se estuvo
      root         la raíz de la web, para una que se sirve en cualquier dirección (el 404);
                   sin ella, sus enlaces son relativos
      volver       a dónde lleva el «volver» que va en vez del menú de abajo; sin él, el menú
      body(ctx)    lo de dentro de <main>. ctx: rel (la raíz, para fotos y scripts) y
                   to(url), la dirección de otra página en el mismo idioma */
export function molde(w, { lang, url, cls, title, description, color, og, hidden, oneLang, root, volver, body }) {
  const { site, L, langPath } = w;
  const depth = (langPath(lang) + url).split('/').filter(Boolean).length;
  const rel = w.preview ? './' : root ?? ('../'.repeat(depth) || './');
  const link = (path) => (w.preview ? `?p=/${path}` : rel + path);
  const en = (l) => (u) => link(langPath(l) + u);   // la dirección de una página en el idioma `l`
  const to = en(lang);
  const asset = (f) => rel + w.version(f);
  const abs = (l) => `${site.url}/${langPath(l)}${url}`;
  const c = color || site.color;
  // fuera de los proyectos, los brillos de la transición (js/glitch.js) llevan los colores de todos
  const colores = cls === 'project' ? '' : `;--colores:${[...new Set(w.projects.map((p) => p.color || site.color))]}`;
  const header = (l) => {
    // el idioma en el que se está; al pulsarlo, el siguiente
    const next = site.langs[(site.langs.indexOf(l) + 1) % site.langs.length];
    return `${cls === 'home' ? '' : `<a class="marca" href="${en(l)('')}">${esc(site.title)}</a>`}
<button type="button" id="theme" aria-label="${MODO[l] || MODO.es}">${ICONS}</button>
${next === l ? '' : `<a href="${en(next)(oneLang ? '' : url)}" hreflang="${next}" aria-label="${langLabel(l)} → ${IDIOMA[next] || next}">${langLabel(l)}</a>`}`;
  };
  const nav = (l) => {
    const menu = (k) => esc(L(site.menu[k], l));
    return `<a class="n-projects" href="${en(l)('proyectos/')}">${menu('projects')}</a>
<span class="n-mid">
<a class="n-about" href="${en(l)('about/')}">${menu('about')}</a>
<a class="n-contact" href="${en(l)('contact/')}">${menu('contact')}</a>
${site.shop ? `<a class="n-shop" href="${esc(site.shop)}" target="_blank" rel="noopener">${menu('shop')}</a>` : ''}
</span>
<a class="n-blog" href="${link('blog/')}">${menu('blog')}</a>`;
  };
  const idiomas = oneLang && JSON.stringify(Object.fromEntries(site.langs.map((l) => [l, { header: header(l), nav: nav(l) }]))).replaceAll('<', '\\u003c');
  const fullTitle = title ? `${title} · ${site.title}` : site.title;
  const desc = description || L(site.description, lang);
  const ogUrl = og && w.og ? `${site.url ? `${site.url}/` : rel}og/${og}.jpg` : '';
  return `<!doctype html>
<html lang="${lang}" data-theme="${site.theme || 'light'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
${w.noindex || hidden ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${abs(lang)}">
${oneLang ? '' : site.langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${abs(l)}">`).join('\n')}`}
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
${ogUrl ? `<meta property="og:image" content="${ogUrl}">\n<meta name="twitter:card" content="summary_large_image">` : ''}
<link rel="icon" href="${favicon(w.drawings.butterfly, cls === 'project' && c)}">
<link rel="preload" href="${rel}fonts/braille.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/transicion.css')}">
<link rel="stylesheet" href="${asset('css/style.css')}">
<style>:root{--c:${c}${colores}}html{cursor:${cursor(c)}}</style>
<script>${headScript(w.preview)}</script>
</head>
<body class="${cls}">
<header>
${header(lang)}
</header>
<main>
${body({ rel, to, asset })}
</main>
${volver == null ? `<nav>
${nav(lang)}
</nav>` : `<footer><a class="back" href="${to(volver)}">${esc(L(site.menu.back, lang))}</a></footer>`}
${idiomas ? `<script type="application/json" id="idiomas">${idiomas}</script>` : ''}
<script src="${asset('js/glitch.js')}" defer></script>
<script src="${asset('js/transicion.js')}" defer></script>
<script src="${asset('js/main.js')}" defer></script>
</body>
</html>
`;
}
