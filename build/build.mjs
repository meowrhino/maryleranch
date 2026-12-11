// Escribe dist/ (HTML con el contenido dentro). `npm run build`.
// En dist/ no se edita nada: se borra y se rehace cada vez.
//   sitio.mjs    lee y valida data/ y projects/
//   pagina.mjs   el molde de todas las páginas
//   galeria.mjs  las fotos de un proyecto y su fondo
//   dibujos.mjs  los dibujos de texto (braille, estrellas)
//   texto.mjs    texto → HTML (y un post del blog: lo usa también worker/index.mjs)
import fs from 'node:fs';
import path from 'node:path';
import { at, DIST, site, about, blog, projects, sharp, fresh, L } from './sitio.mjs';
import { esc, md, paras, post } from './texto.mjs';
import { ascii, drawing, starsHtml, wingsHtml } from './dibujos.mjs';
import { still, background, gallery, measure } from './galeria.mjs';
import { noindex, BASE, langPath, pages, page, contactHtml } from './pagina.mjs';

// Las ramas del árbol: dónde cae el título de cada proyecto, en orden. Cinco por
// dibujo; con más proyectos el dibujo se repite hacia abajo y las ramas con él.
// [lado al que se agarra, «top» en vw] (el dibujo mide lo que mide el ancho).
const BRANCHES = [['left:6.5%', 7.8], ['right:2.2%', 34.5], ['left:4.5%', 63.3], ['right:3.4%', 86.6], ['left:28.4%', 112.5]];
// el tamaño de letra del árbol (vw) y el alto de un dibujo: filas × 1.15 (line-height) × letra.
// Los dos pasan al CSS (--tf, --oh): aquí está el único sitio donde se cambian
const TREE_FONT = 3.13;
const ORNAMENT_H = drawing('ornament').split('\n').length * 1.15 * TREE_FONT;
const branch = (i) => {
  const [side, top] = BRANCHES[i % BRANCHES.length];
  return `${side};top:${(top + Math.floor(i / BRANCHES.length) * ORNAMENT_H).toFixed(1)}vw`;
};

// ── construir ───────────────────────────────────────────────────────────────
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
for (const d of ['css', 'js', 'fonts']) fs.cpSync(at(d), path.join(DIST, d), { recursive: true });
fs.writeFileSync(path.join(DIST, '.nojekyll'), '');

for (const p of projects) {
  fs.cpSync(at('projects', p.slug, 'img'), path.join(DIST, 'projects', p.slug, 'img'), { recursive: true });
  p.bg = background(p);
  await measure(p);
  if (sharp && p.cover) {
    // la imagen al compartir, 1200×630, en .cache/og/ (se rehace si cambia la portada)
    const src = at('projects', p.slug, 'img', still(p, p.cover)), og = at('.cache', 'og', `${p.slug}.jpg`);
    if (!fresh(og, src)) {
      fs.mkdirSync(path.dirname(og), { recursive: true });
      await sharp(src).resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 }).toFile(og);
    }
    fs.cpSync(og, path.join(DIST, 'og', `${p.slug}.jpg`));
  }
}
const homeOg = sharp && projects[0]?.cover ? projects[0].slug : '';

const copies = Math.max(1, Math.ceil(projects.length / BRANCHES.length));
for (const lang of site.langs) {
  page({ lang, url: '', cls: 'home', og: homeOg, body: () => `${starsHtml('home')}
${wingsHtml()}
<h1>${esc(site.title)}</h1>` });

  page({ lang, url: 'proyectos/', cls: 'projects', title: L(site.menu.projects, lang), og: homeOg, body: (rel, base) => `<h1 class="sr">${esc(L(site.menu.projects, lang))}</h1>
<div class="tree" style="--copies:${copies};--tf:${TREE_FONT}vw;--oh:${ORNAMENT_H.toFixed(2)}vw">
${ascii(Array(copies + 1).fill(drawing('ornament')).join('\n'), 'ornament')}
<ul>
${projects.map((p, i) => `<li style="${branch(i)};--c:${p.color || site.color}"><a href="${base}${p.slug}/">${esc(p.title)}</a></li>`).join('\n')}
</ul>
</div>` });

  page({ lang, url: 'about/', cls: 'about', title: L(site.menu.about, lang), og: homeOg, description: L(about.text, lang)?.[0]?.replace(/\*/g, '').slice(0, 160), body: () => `${ascii(drawing('cat'), 'cat')}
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
    page({ lang, url: `${p.slug}/`, cls: 'project', title: p.title, color: p.color, og: p.cover ? p.slug : '',
      description: L(p.description, lang) || (Array.isArray(text?.[0]) ? text[0].join(' ') : text?.[0] || '').slice(0, 160),
      body: (rel, base) => `${p.bg}
<h1>${esc(p.title)}</h1>
<div class="text">
${paras(text)}
</div>
<div class="gallery">
${gallery(p, rel, 0, 1)}
</div>
<div class="sheet">
${p.subtitle ? `<h2>${md(L(p.subtitle, lang))}</h2>` : ''}
${details?.length ? `<p>${details.map(md).join('<br>')}</p>` : ''}
${p.credits?.length ? `<p>${p.credits.map((c) => `${esc(L(c.role, lang))}: ${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}`).join('<br>')}</p>` : ''}
</div>
<div class="gallery">
${gallery(p, rel, 1, Infinity)}
</div>
${writing?.length ? `<div class="text writing">\n${paras(writing)}\n</div>` : ''}
<a class="back" href="${base}proyectos/">${esc(L(site.menu.back, lang))}</a>` });
  }
}

// ── el blog: una sola página, sin idiomas. Aquí salen los posts de ejemplo; en
// Cloudflare, el Worker (worker/index.mjs) cambia lo de dentro de <ol class="posts">
// por los de verdad. /admin/ y /login/ son suyas: fuera de Cloudflare no hacen nada.
const one = { lang: site.lang, oneLang: true };
page({ ...one, url: 'blog/', cls: 'blog', title: 'blog', og: homeOg, body: (rel) => `${ascii(drawing('vine'), 'bg')}
<h1 class="sr">blog</h1>
<ol class="posts">
${blog.map((x) => post(x, { src: (f) => rel + f })).join('\n')}
</ol>` });

page({ ...one, url: 'admin/', cls: 'blog admin', title: 'publicar', hidden: true, body: (rel) => `<form class="publish" method="post" action="/api/posts" enctype="multipart/form-data">
<label><span class="y">texto</span><textarea name="text" rows="6" required></textarea></label>
<label><span class="y">foto</span><span><input type="file" name="image" accept="image/*"> <span class="hint">se pasa a webp, máx. 2000 px</span></span></label>
<p><span class="y"></span><span><button>publicar</button> <span class="hint state" role="status"></span></span></p>
</form>
<h2>publicado</h2>
<ol class="posts">
${blog.map((x) => post(x, { src: (f) => rel + f, del: true })).join('\n')}
</ol>
<form class="logout" method="post" action="/api/logout"><button>salir</button></form>
<script src="${rel}js/admin.js" defer></script>` });

// si la contraseña no es, el Worker devuelve esta misma página con el aviso a la vista
page({ ...one, url: 'login/', cls: 'blog admin', title: 'entrar', hidden: true, body: () => `<form class="publish" method="post" action="/api/login">
<label><span class="y">contraseña</span><input type="password" name="password" required autocomplete="current-password" autofocus></label>
<p class="error" hidden><span class="y"></span><span>no es esta</span></p>
<p><span class="y"></span><button>entrar</button></p>
</form>` });

// una dirección que no existe: 404, no la portada. Se sirve en cualquier dirección,
// así que sus enlaces van desde la raíz de la web (BASE)
page({ lang: site.lang, url: '', file: '404.html', root: BASE, cls: 'contact-page', title: '404', hidden: true, body: () => `${ascii(drawing('lily'), 'bg')}\n<h1>404</h1>` });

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
