// Las fotos de un proyecto: su galería y su fondo braille.
import fs from 'node:fs';
import { at, sharp } from './sitio.mjs';
import { esc } from './texto.mjs';
import { braille } from './braille.mjs';
import { rng, ascii, wavePick } from './dibujos.mjs';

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
export const still = (p, n) => (p.media[n] === 'webm' ? `${n}.poster.webp` : `${n}.webp`);

// El fondo de un proyecto: su dibujo (projects/<slug>/background.txt, pegado de
// imgToBraille o hecho a mano) y, si no lo tiene, su foto «background» pasada a braille.
export async function background(p) {
  const txt = at('projects', p.slug, 'background.txt');
  if (fs.existsSync(txt)) return ascii(fs.readFileSync(txt, 'utf8'), 'bg', wavePick(p.slug));
  const file = at('projects', p.slug, 'img', still(p, p.background || p.cover || ''));
  if (!sharp || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return '';
  const cols = 64, rows = 40;
  const { data } = await sharp(file).resize(cols * 2, rows * 4, { fit: 'cover' }).grayscale().normalise().raw().toBuffer({ resolveWithObject: true });
  return ascii(braille(data, cols * 2, rows * 4), 'bg', wavePick(p.slug));
}

// La galería se coloca sola: tamaños, lado y solapes salen del nombre del
// proyecto, así que cada uno tiene la suya y no cambia entre visitas.
export async function gallery(p, rel, from, to) {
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
