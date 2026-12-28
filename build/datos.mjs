// Lo que la web tiene: lee data/, projects/ y los dibujos, lo comprueba y lo deja listo
// para las plantillas (paginas.mjs). Lo usan el build y la vista previa, así que no toca
// el disco: quien lo llama trae cómo leer.
//
//   text(ruta)   el contenido de un fichero, o undefined si no está
//   head(ruta)   sus primeros 30 bytes (Uint8Array), o undefined si no está
//
// Devuelve { errors, site, about, blog, projects, drawings }. Con algo en `errors`, lo demás
// puede estar a medias: no se pinta.
import { leerJSON, validar } from './validar.mjs';

const DRAWINGS = ['wings', 'ornament', 'vine', 'sparkle', 'butterflies', 'butterfly'];
// las carpetas que ya usa la web en dist/: un proyecto no se puede llamar así
const RESERVED = ['proyectos', 'about', 'contact', 'blog', 'admin', 'login', 'api', 'media', 'css', 'js', 'fonts', 'og', 'img', 'projects', '404'];

/** Ancho y alto de un .webp, de su cabecera; null si no es un webp de verdad (un .jpg
    renombrado). Copiado de almarbra (build/proyectos.mjs). */
export function webpSize(b) {
  const ascii = (at, n) => String.fromCharCode(...b.subarray(at, at + n));
  if (b.length < 30 || ascii(0, 4) !== 'RIFF' || ascii(8, 4) !== 'WEBP') return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const u24 = (at) => v.getUint16(at, true) | (v.getUint8(at + 2) << 16);
  const chunk = ascii(12, 4);
  if (chunk === 'VP8X') return { w: 1 + u24(24), h: 1 + u24(27) };
  if (chunk === 'VP8L') {
    const bits = v.getUint32(21, true);
    return { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { w: v.getUint16(26, true) & 0x3fff, h: v.getUint16(28, true) & 0x3fff };   // VP8
}

export async function cargar({ text, head }) {
  // un JSON, comprobado con schema/<tipo>.json; lo que esté mal va a `errors`
  async function json(file, type, errors) {
    const t = await text(file);
    if (t === undefined) return errors.push(`falta el archivo ${file}`), null;
    try {
      const data = leerJSON(t, file);
      errors.push(...validar(data, JSON.parse(await text(`schema/${type}.json`)), file));
      return data;
    } catch (e) {
      if (!e.json) throw e;
      return errors.push(e.message), null;
    }
  }

  // Lo que hay detrás de un número de `photos`: { video, still, w, h }. `still` es la foto, o
  // el fotograma de un vídeo (null si no lo tiene, y entonces tampoco hay medidas).
  async function media(img, n, errors) {
    const video = !(await head(`${img}/${n}.webp`)) && !!(await head(`${img}/${n}.webm`));
    const still = video ? `${n}.poster.webp` : `${n}.webp`;
    const bytes = await head(`${img}/${still}`);
    if (!bytes) return video ? { video, still: null } : null;
    const size = webpSize(bytes);
    if (!size) errors.push(`${img}/${still} no es un webp de verdad: pásala por imgToWeb y vuelve a subirla`);
    return { video, still, ...size };
  }

  async function project(slug, errors) {
    const dir = `projects/${slug}`, file = `${dir}/project.json`, img = `${dir}/img`;
    if (RESERVED.includes(slug) || site.langs.includes(slug)) errors.push(`el proyecto «${slug}» se llama igual que una página de la web: cámbiale el nombre a la carpeta`);
    const p = await json(file, 'project', errors);
    if (!p || errors.length) return null;
    const names = [...new Set([...p.photos, p.cover].filter(Boolean))];
    const found = await Promise.all(names.map((n) => media(img, n, errors)));
    if (!found.some(Boolean)) errors.push(`${file}: no encuentro ninguna de sus fotos en ${img}/ (1.webp, 2.webp…, de imgToWeb)`);
    else names.forEach((n, i) => { if (!found[i]) errors.push(`${file}: no existe la foto ${img}/${n}.webp`); });
    const all = Object.fromEntries(names.map((n, i) => [n, found[i]]));
    if (p.cover && all[p.cover]?.video && !all[p.cover].still) errors.push(`${file}: la portada ("cover": "${p.cover}") es un vídeo y falta su fotograma, ${img}/${p.cover}.poster.webp: súbelo, o pon una foto de portada`);
    return { ...p, slug, media: all, background: await text(`${dir}/background.txt`) };
  }

  const errors = [];
  const site = await json('data/site.json', 'site', errors);
  const about = await json('data/about.json', 'about', errors);
  // los posts de ejemplo: los de verdad los pone el Worker (worker/index.mjs) en Cloudflare
  const blog = await json('data/blog-ejemplo.json', 'blog-ejemplo', errors);
  if (errors.length) return { errors };

  const lists = site.projects.map(() => []);   // los errores de cada proyecto, en su orden
  const projects = await Promise.all(site.projects.map((slug, i) => project(slug, lists[i])));
  const drawings = Object.fromEntries(await Promise.all(DRAWINGS.map(async (n) => [n, (await text(`assets/ascii/${n}.txt`)).trimEnd()])));
  return { errors: lists.flat(), site, about, blog, projects, drawings };
}
