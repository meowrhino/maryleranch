// Las fotos de un proyecto: su galería y su fondo braille.
import fs from 'node:fs';
import path from 'node:path';
import { at, DIST, fresh, sharp } from './sitio.mjs';
import { esc } from './texto.mjs';
import { rng, ascii, drawing } from './dibujos.mjs';

// Antes de pintar (sharp es asíncrono y las plantillas no), de cada foto: su ancho y
// su alto (p.sizes) y sus versiones pequeñas, WIDTHS px de ancho (srcset), para que el
// móvil no baje la de 2000. Se hacen en .cache/img/ y se copian a dist/ junto a la foto.
const WIDTHS = [800, 1200];
export async function measure(p) {
  p.sizes = {};
  for (const n of p.photos) {
    if (!sharp || p.media[n] !== 'webp') continue;
    const src = at('projects', p.slug, 'img', `${n}.webp`);
    const m = await sharp(src).metadata();
    const smaller = WIDTHS.filter((w) => w < m.width);
    for (const w of smaller) {
      const out = at('.cache', 'img', p.slug, `${n}-${w}.webp`);
      if (!fresh(out, src)) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        await sharp(src).resize({ width: w }).webp({ quality: 85 }).toFile(out);
      }
      fs.cpSync(out, path.join(DIST, 'projects', p.slug, 'img', `${n}-${w}.webp`));
    }
    p.sizes[n] = { w: m.width, h: m.height, smaller };
  }
}
// la foto (o el fotograma de un vídeo) que hace de imagen fija
export const still = (p, n) => (p.media[n] === 'webm' ? `${n}.poster.webp` : `${n}.webp`);

// El fondo de un proyecto: su dibujo (projects/<slug>/background.txt, pegado de
// imgToBraille o hecho a mano) y, si no lo tiene, las mariposas de todos.
export function background(p) {
  const txt = at('projects', p.slug, 'background.txt');
  return ascii(fs.existsSync(txt) ? fs.readFileSync(txt, 'utf8') : drawing('butterflies'), 'bg');
}

// las versiones de una foto y lo que ocupa en pantalla (--w %; en el móvil, casi todo el ancho)
const srcset = (src, n, s, pct) => (s?.smaller.length
  ? ` srcset="${[...s.smaller.map((x) => `${src}${n}-${x}.webp ${x}w`), `${src}${n}.webp ${s.w}w`].join(', ')}" sizes="(max-width: 700px) 100vw, ${pct}vw"`
  : '');

// La galería se coloca sola: tamaños, lado y solapes salen del nombre del
// proyecto, así que cada uno tiene la suya y no cambia entre visitas.
export function gallery(p, rel, from, to) {
  const r = rng(p.slug);
  const out = [];
  for (let i = 0; i < p.photos.length; i++) {
    const n = p.photos[i], s = p.sizes[n];
    const landscape = !s || s.w >= s.h;
    // la primera, grande y a la derecha; las demás, de tamaños parecidos, a un lado y al otro
    const w = i === 0 ? 68 : Math.round(landscape ? 50 + r() * 14 : 34 + r() * 10);
    const x = i === 0 ? 1 : (i % 2 ? r() * 0.25 : 0.75 + r() * 0.25);
    const o = i === 0 ? 0 : Math.round(-9 + r() * 12);
    if (i < from || i >= to) continue;
    const src = `${rel}projects/${p.slug}/img/`;
    const media = p.media[n] === 'webm'
      ? `<video src="${src}${n}.webm" autoplay loop muted playsinline${fs.existsSync(at('projects', p.slug, 'img', `${n}.poster.webp`)) ? ` poster="${src}${n}.poster.webp"` : ''}></video>`
      : `<img src="${src}${n}.webp"${srcset(src, n, s, w)} alt="${esc(p.title)}, ${i + 1}"${s ? ` width="${s.w}" height="${s.h}"` : ''}${i ? ' loading="lazy"' : ''}>`;
    out.push(`<figure style="--w:${w}%;--x:${x.toFixed(2)};--o:${o}vw">${media}</figure>`);
  }
  return out.join('\n');
}
