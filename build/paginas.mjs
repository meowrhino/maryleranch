// Las páginas de la web: los datos (datos.mjs) → qué páginas hay y qué lleva cada una.
// Lo usan el build, que las escribe en dist/, y la vista previa, que pinta la que se pide.
import { esc, md, paras, posts, summary } from './texto.mjs';
import { ascii, stars, wings } from './dibujos.mjs';
import { gallery } from './galeria.mjs';
import { molde } from './pagina.mjs';

// Las ramas del árbol: dónde cae el título de cada proyecto, en orden. Cinco por
// dibujo; con más proyectos el dibujo se repite hacia abajo y las ramas con él.
// [lado al que se agarra, «top»], en % del ancho del dibujo (--u, en css/style.css).
const BRANCHES = [['left:6.5%', 18.6], ['right:2.2%', 44.6], ['left:4.5%', 72.5], ['right:3.4%', 95.2], ['left:28.4%', 120.3]];

function tree({ projects, drawings, site }, to) {
  const rows = drawings.ornament.split('\n');
  const font = 100 / (rows[0].length * 0.7);     // un carácter mide 0.7em × 1.15em: el dibujo, a todo el ancho
  const height = rows.length * 1.15 * font;
  const copies = Math.max(1, Math.ceil(projects.length / BRANCHES.length));
  const branch = (i) => {
    const [side, top] = BRANCHES[i % BRANCHES.length];
    return `${side};top:calc(${(top + Math.floor(i / BRANCHES.length) * height).toFixed(1)} * var(--u))`;
  };
  return `<div class="tree" style="--tf:${font.toFixed(3)};--h:${(copies * height).toFixed(2)}">
${ascii(Array(copies).fill(drawings.ornament).join('\n'), 'ornament')}
<ul>
${projects.map((p, i) => `<li style="${branch(i)};--c:${p.color || site.color}"><a href="${to(`${p.slug}/`)}">${esc(p.title)}</a></li>`).join('\n')}
</ul>
</div>`;
}

const contact = ({ site, L }, lang) => `<address class="contact">
<h2>${esc(L(site.menu.contact, lang))}</h2>
${site.email ? `<a href="mailto:${esc(site.email)}">mail</a>` : ''}
${site.instagram ? `<a href="https://www.instagram.com/${esc(site.instagram)}/" target="_blank" rel="noopener">IG</a>` : ''}
</address>`;

// el CV; entre apartado y apartado, una mariposita
const cv = ({ about, drawings, L }, lang) => (about.cv || []).map((s) => `<section class="cv">
<h2>${esc(L(s.title, lang))}</h2>
<ul>
${s.items.map((it) => `<li>${esc(it.date)} | ${md(L(it.text, lang))}</li>`).join('\n')}
</ul>
</section>`).join(`\n${ascii(drawings.butterfly, 'separa')}\n`);

// la ficha: el subtítulo, los datos y los créditos
function sheet({ L }, p, lang) {
  const subtitle = L(p.subtitle, lang), details = L(p.details, lang);
  const credit = (c) => {
    const role = L(c.role, lang), name = esc(c.name);
    return `${role ? `${esc(role)}: ` : ''}${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${name}</a>` : name}`;
  };
  return `<div class="sheet">
${subtitle ? `<h2>${md(subtitle)}</h2>` : ''}
${details?.length ? `<p>${details.map(md).join('<br>')}</p>` : ''}
${p.credits?.length ? `<p>${p.credits.map(credit).join('<br>')}</p>` : ''}
</div>`;
}

function project(w, p, lang, { rel, to }) {
  const { L, site, drawings } = w;
  const [first, ...others] = gallery(p, { rel, resized: w.resized });
  // el poema del principio, a la izquierda; desde el primer párrafo, a la derecha
  const writing = L(p.writing, lang) || [], prose = writing.findIndex((t) => typeof t === 'string');
  // si falta en este idioma sale en otro: se dice en cuál, para los lectores de pantalla
  const otro = p.writing && !p.writing[lang]?.length && Object.keys(p.writing).find((l) => p.writing[l] === writing);
  const parts = prose > 0 ? [writing.slice(0, prose), writing.slice(prose)] : [writing];
  return `${ascii(p.background ?? drawings.butterflies, 'bg')}
<h1>${esc(p.title)}</h1>
<div class="text">
${paras(L(p.text, lang))}
</div>
<div class="gallery">
${first}
</div>
${sheet(w, p, lang)}
<div class="gallery">
${others.join('\n')}
</div>
${writing.length ? `<div class="writing"${otro ? ` lang="${otro}"` : ''}>\n${parts.map((t) => `<div class="text">\n${paras(t)}\n</div>`).join('\n')}\n</div>` : ''}
<a class="back" href="${to('proyectos/')}">${esc(L(site.menu.back, lang))}</a>`;
}

/** Las páginas, en orden: { path, hidden, html() }. `path` es la dirección ('en/about/').
    `data`, de datos.mjs; lo que depende de dónde se pinta lo trae quien llama:
      version(f)   un css o js con su ?v=        noindex   no se indexa
      og           hay imágenes para compartir   resized   hay fotos pequeñas
      root         la raíz de la web, para el 404
      preview      los enlaces, a ?p=/… (la vista previa) */
export function paginas(data, { version = (f) => f, noindex = true, og = false, resized = false, root = '/', preview = false } = {}) {
  const { site, about, blog, projects, drawings } = data;
  const has = (v) => (Array.isArray(v) ? v.length > 0 : Boolean(v));
  const w = {
    ...data, version, noindex, og, resized, preview,
    // un campo por idioma: el pedido; si falta o está vacío, el de la web; si no, el primero que haya
    L: (v, lang) => (v == null || typeof v === 'string' || Array.isArray(v) ? v : [v[lang], v[site.lang], ...Object.values(v)].find(has)),
    langPath: (lang) => (lang === site.lang ? '' : `${lang}/`),
  };
  const { L } = w;
  const homeOg = projects[0]?.cover ? projects[0].slug : '';
  const pages = [];
  const add = (p) => pages.push({ path: w.langPath(p.lang) + p.url, hidden: !!p.hidden, html: () => molde(w, { og: homeOg, ...p }) });

  for (const lang of site.langs) {
    add({ lang, url: '', cls: 'home', body: () => `${stars('home')}
${wings(drawings.wings)}
<h1 class="marca">${esc(site.title)}</h1>` });

    const title = L(site.menu.projects, lang);
    add({ lang, url: 'proyectos/', cls: 'projects', title, body: ({ to }) => `<h1 class="sr">${esc(title)}</h1>
${tree(w, to)}` });

    add({ lang, url: 'about/', cls: 'about', title: L(site.menu.about, lang), description: summary(L(about.text, lang)?.[0]), body: () => `<h1 class="sr">${esc(site.title)}</h1>
<div class="cols">
<div class="bio">
${paras(L(about.text, lang))}
<div class="fila">
${contact(w, lang)}
${ascii(drawings.butterflies, 'adorno')}
</div>
</div>
<div>
${cv(w, lang)}
</div>
</div>
<p class="firma">web: <a href="https://meowrhino.studio" target="_blank" rel="noopener">meowrhino.studio</a></p>` });

    add({ lang, url: 'contact/', cls: 'contact-page', title: L(site.menu.contact, lang), body: () => `<h1 class="sr">${esc(site.title)}</h1>
${stars('contact')}
${wings(drawings.wings)}
${contact(w, lang)}` });

    for (const p of projects) add({ lang, url: `${p.slug}/`, cls: 'project', title: p.title, color: p.color, og: p.cover ? p.slug : '',
      description: L(p.description, lang) || summary(L(p.text, lang)?.[0]), body: (ctx) => project(w, p, lang, ctx) });
  }

  // El blog: una sola página para todos los idiomas, con los posts en el que se escriban. Aquí salen los posts de ejemplo; en Cloudflare, el
  // Worker (worker/index.mjs) cambia lo de dentro de <ol class="posts"> por los de verdad.
  // /admin/ y /login/ son suyas: fuera de Cloudflare no hacen nada.
  const one = { lang: site.lang, oneLang: true };
  const list = (rel, del) => `<ol class="posts">\n${posts(blog, { src: (f) => rel + f, del })}\n</ol>`;
  add({ ...one, url: 'blog/', cls: 'blog', title: 'blog', body: ({ rel }) => `${ascii(drawings.vine, 'bg')}
<h1 class="sr">blog</h1>
${list(rel)}` });

  add({ ...one, url: 'admin/', cls: 'blog admin', title: 'publicar', og: '', hidden: true, body: ({ rel, asset }) => `<form class="publish" method="post" action="/api/posts" enctype="multipart/form-data">
<label><span class="y">texto</span><textarea name="text" rows="6" required></textarea></label>
<label><span class="y">foto</span><span><input type="file" name="image" accept="image/*"> <span class="hint">se pasa a webp, máx. 2000 px</span></span></label>
<p><span class="y"></span><span><button>publicar</button> <span class="hint state" role="status"></span></span></p>
</form>
<h2>publicado</h2>
${list(rel, true)}
<form class="logout" method="post" action="/api/logout"><button>salir</button></form>
<script src="${asset('js/admin.js')}" defer></script>` });

  // si la contraseña no es, el Worker devuelve esta misma página con el aviso a la vista
  add({ ...one, url: 'login/', cls: 'blog admin', title: 'entrar', og: '', hidden: true, body: () => `<form class="publish" method="post" action="/api/login">
<label><span class="y">contraseña</span><input type="password" name="password" required autocomplete="current-password" autofocus></label>
<p class="error" hidden><span class="y"></span><span>no es esta</span></p>
<p><span class="y"></span><button>entrar</button></p>
</form>` });

  // una dirección que no existe: 404, no la portada. Se sirve en cualquier dirección,
  // así que sus enlaces van desde la raíz de la web
  pages.push({ path: '404.html', hidden: true, html: () => molde(w, { lang: site.lang, url: '', root, cls: 'contact-page', title: '404', hidden: true, oneLang: true,
    body: () => `${ascii(drawings.sparkle, 'bg')}\n<h1>404</h1>` }) });
  return pages;
}
