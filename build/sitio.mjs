// Lo que la web tiene: lee data/ y projects/, lo valida y lo deja listo para los
// demás módulos del build. Si algo está mal, para aquí con el aviso en castellano.
import fs from 'node:fs';
import path from 'node:path';
import { leerJSON, validar } from './validar.mjs';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const DIST = path.join(ROOT, 'dist');
export const at = (...p) => path.join(ROOT, ...p);

// ── leer y validar ──────────────────────────────────────────────────────────
const errors = [];
const schema = (type) => JSON.parse(fs.readFileSync(at('schema', `${type}.json`), 'utf8'));
// lee un JSON y lo comprueba con schema/<tipo>.json; si algo está mal, lo apunta y sigue
function readJSON(file, type) {
  if (!fs.existsSync(at(file))) return errors.push(`✗ falta el archivo ${file}`), null;
  let data;
  try {
    data = leerJSON(fs.readFileSync(at(file), 'utf8'), file);
  } catch (e) {
    return errors.push(`✗ ${e.message}`), null;
  }
  if (type) errors.push(...validar(data, schema(type), file).map((m) => `✗ ${m}`));
  return data;
}
function stop() {
  if (!errors.length) return;
  console.error(errors.join('\n'));
  console.error('\nLa web no se ha generado. Arregla lo de arriba y vuelve a probar.');
  process.exit(1);
}

export const site = readJSON('data/site.json', 'site');
export const about = readJSON('data/about.json', 'about');
// los posts de ejemplo: los de verdad los pone el Worker (worker/index.mjs) en Cloudflare
export const blog = readJSON('data/blog-ejemplo.json') || [];
stop();

// las carpetas que ya usa la web en dist/: un proyecto no se puede llamar así
const RESERVED = ['proyectos', 'about', 'contact', 'blog', 'admin', 'login', 'api', 'media', 'css', 'js', 'fonts', 'og', 'img', 'projects', '404', ...site.langs];
export const projects = [];
for (const slug of site.projects) {
  const file = `projects/${slug}/project.json`;
  if (RESERVED.includes(slug)) errors.push(`✗ el proyecto «${slug}» se llama igual que una página de la web: cámbiale el nombre a la carpeta`);
  const p = readJSON(file, 'project');
  if (!p) continue;
  p.slug = slug;
  p.media = {};
  if (!fs.existsSync(at('projects', slug, 'img'))) {
    errors.push(`✗ falta la carpeta projects/${slug}/img/, con sus fotos (1.webp, 2.webp…, de imgToWeb)`);
    continue;
  }
  for (const n of new Set([...(p.photos || []), p.cover].filter(Boolean))) {
    const kind = ['webp', 'webm'].find((ext) => fs.existsSync(at('projects', slug, 'img', `${n}.${ext}`)));
    if (!kind) errors.push(`✗ ${file}: no existe la foto projects/${slug}/img/${n}.webp`);
    p.media[n] = kind;
  }
  projects.push(p);
}
// una carpeta que no está en la lista no sale: puede ser a propósito, pero se avisa
for (const d of fs.readdirSync(at('projects'))) {
  if (fs.existsSync(at('projects', d, 'project.json')) && !site.projects.includes(d)) console.warn(`⚠ projects/${d}/ no está en data/site.json → "projects": no sale en la web`);
}
stop();

// lo que hace sharp va a .cache/, fuera de git, y se rehace solo si la foto de la que sale ha cambiado
export const fresh = (out, src) => fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs;

export let sharp = null;
try {
  sharp = (await import('sharp')).default;
} catch {
  console.warn('⚠ sharp no está instalado (npm install): la web sale sin imágenes para compartir');
}

// un campo por idioma: el pedido; si no está, el de la web; si no, el primero que haya
export const L = (v, lang) => (v == null || typeof v === 'string' || Array.isArray(v)) ? v : (v[lang] ?? v[site.lang] ?? Object.values(v)[0]);
