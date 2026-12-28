// Escribe dist/ (HTML con el contenido dentro). `npm run build`.
// En dist/ no se edita nada: se borra y se rehace cada vez.
//   datos.mjs     lee y comprueba data/ y projects/       validar.mjs   un JSON con su esquema
//   paginas.mjs   qué páginas hay y qué lleva cada una    pagina.mjs    el molde de todas
//   galeria.mjs   las fotos de un proyecto                dibujos.mjs   los dibujos de texto
//   texto.mjs     texto → HTML, y los posts del blog (los usa también worker/index.mjs)
// Ninguno de esos toca el disco: los usa igual la vista previa (preview.mjs). Aquí va lo que
// sí: leer, hacer las fotos pequeñas y las de compartir (sharp), y escribir.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { cargar } from './datos.mjs';
import { smaller } from './galeria.mjs';
import { paginas } from './paginas.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const at = (...p) => path.join(ROOT, ...p);

function stop(errors) {
  if (!errors.length) return;
  console.error(errors.map((e) => `✗ ${e}`).join('\n'));
  console.error('\nLa web no se ha generado. Arregla lo de arriba y vuelve a probar.');
  process.exit(1);
}

// ── leer y comprobar ────────────────────────────────────────────────────────
function head(file) {
  if (!fs.existsSync(at(file))) return undefined;
  const fd = fs.openSync(at(file)), bytes = new Uint8Array(30);
  const n = fs.readSync(fd, bytes, 0, 30, 0);
  fs.closeSync(fd);
  return bytes.subarray(0, n);
}
const text = (file) => (fs.existsSync(at(file)) ? fs.readFileSync(at(file), 'utf8') : undefined);

const data = await cargar({ text, head });
stop(data.errors);
const { site, projects } = data;
// una carpeta que no está en la lista no sale: puede ser a propósito, pero se avisa
for (const d of fs.readdirSync(at('projects'))) {
  if (fs.existsSync(at('projects', d, 'project.json')) && !site.projects.includes(d)) console.warn(`⚠ projects/${d}/ no está en data/site.json → "projects": no sale en la web`);
}

// ── las fotos derivadas ─────────────────────────────────────────────────────
// Van a .cache/ (fuera de git) y se copian a dist/ con el resto. Se rehacen solas si la foto
// de la que salen ha cambiado. Sin sharp, la web sale igual, sin ellas.
const sharp = await import('sharp').then((m) => m.default, () => {
  console.warn('⚠ sharp no está instalado (npm install): la web sale sin fotos pequeñas ni imágenes para compartir');
});
const derived = [];   // [de .cache/, a dist/]
const damaged = new Map();   // un aviso por foto, aunque fallen sus dos tamaños
async function derive(src, cache, dest, make) {
  const out = at('.cache', cache);
  derived.push([out, dest]);
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(at(src)).mtimeMs) return;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  try {
    await make(sharp(at(src))).toFile(out);
  } catch (e) {
    fs.rmSync(out, { force: true });   // a medias, la próxima vez pasaría por buena
    damaged.set(src, `${src} está dañada y no se puede abrir: pásala por imgToWeb y vuelve a subirla. Detalle: ${e.message.split('\n')[0]}`);
  }
}
if (sharp) {
  for (const p of projects) {
    const img = `projects/${p.slug}/img`;
    await Promise.all([...new Set(p.photos)].flatMap((n) => smaller(p.media[n]).map((w) => derive(`${img}/${n}.webp`, `img/${p.slug}/${n}-${w}.webp`, `${img}/${n}-${w}.webp`,
      (s) => s.resize({ width: w }).webp({ quality: 85 })))));
    // la imagen al compartir, 1200×630
    if (p.cover) await derive(`${img}/${p.media[p.cover].still}`, `og/${p.slug}.jpg`, `og/${p.slug}.jpg`,
      (s) => s.resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 80 }));
  }
}
stop([...damaged.values()]);

// ── escribir dist/ ──────────────────────────────────────────────────────────
function write(file, content) {
  fs.mkdirSync(path.dirname(path.join(DIST, file)), { recursive: true });
  fs.writeFileSync(path.join(DIST, file), content);
}
fs.rmSync(DIST, { recursive: true, force: true });
// _headers, la caché: solo lo lee Cloudflare
for (const f of ['css', 'js', 'fonts', '_headers', ...projects.map((p) => `projects/${p.slug}/img`)]) fs.cpSync(at(f), path.join(DIST, f), { recursive: true });
for (const [from, to] of derived) fs.cpSync(from, path.join(DIST, to));
// la página para elegir el color de la transición, en /prueba2/; manus/ no va en la copia de Mary
if (fs.existsSync(at('manus/prueba2'))) fs.cpSync(at('manus/prueba2'), path.join(DIST, 'prueba2'), { recursive: true });
write('.nojekyll', '');

// en la Action de meowrhino/maryleranch se publica en github.io/<repo>/, sin indexar
const ghPages = !!process.env.GITHUB_ACTIONS;
const noindex = !site.url || ghPages;
const hashes = new Map();
const hash = (f) => hashes.get(f) ?? hashes.set(f, crypto.createHash('md5').update(fs.readFileSync(at(f))).digest('hex').slice(0, 8)).get(f);
const pages = paginas(data, {
  version: (f) => `${f}?v=${hash(f)}`,
  noindex, og: !!sharp, resized: !!sharp,
  root: ghPages ? `/${process.env.GITHUB_REPOSITORY.split('/')[1]}/` : '/',
});
for (const p of pages) write(p.path.endsWith('.html') ? p.path : `${p.path}index.html`, p.html());

const open = pages.filter((p) => !p.hidden);
if (noindex) {
  write('robots.txt', 'User-agent: *\nDisallow: /\n');
} else {
  write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${open.map((p) => `<url><loc>${site.url}/${p.path}</loc></url>`).join('\n')}
</urlset>
`);
  write('robots.txt', `Sitemap: ${site.url}/sitemap.xml\n`);
}
console.log(`✓ ${open.length} páginas en dist/ (${projects.length} proyectos, ${site.langs.join(', ')})`);
