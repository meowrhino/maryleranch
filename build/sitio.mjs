// Lo que la web tiene: lee data/ y projects/, lo valida y lo deja listo para los
// demás módulos del build. Si algo está mal, para aquí con el aviso en castellano.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const DIST = path.join(ROOT, 'dist');
export const at = (...p) => path.join(ROOT, ...p);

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

export const site = readJSON('data/site.json');
export const about = readJSON('data/about.json');
// los posts de ejemplo: los de verdad los pone el Worker (worker/index.mjs) en Cloudflare
export const blog = readJSON('data/blog-ejemplo.json') || [];
stop();

const RESERVED = ['proyectos', 'about', 'contact', 'blog', 'admin', 'login', 'api', 'media', 'css', 'js', 'og', 'img', ...site.langs];
export const projects = [];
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

export let sharp = null;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.warn('⚠ sharp no está instalado (npm install): la web sale sin fondos braille ni imágenes para compartir');
}

// un campo por idioma: el pedido; si no está, el de la web; si no, el primero que haya
export const L = (v, lang) => (v == null || typeof v === 'string' || Array.isArray(v)) ? v : (v[lang] ?? v[site.lang] ?? Object.values(v)[0]);
