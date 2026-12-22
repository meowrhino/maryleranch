// Las fotos de un proyecto → HTML.
import { esc } from './texto.mjs';
import { rng } from './dibujos.mjs';

// las versiones pequeñas de una foto (px de ancho), para que el móvil no baje la de 2000:
// las hace el build con sharp, como img/<n>-<ancho>.webp
export const smaller = (m) => [800, 1200].filter((w) => !m.video && w < m.w);

// lo que ocupa en pantalla: `pct` % del ancho; en el móvil, casi todo
function srcset(src, n, m, pct) {
  const small = smaller(m);
  return small.length
    ? ` srcset="${[...small.map((w) => `${src}${n}-${w}.webp ${w}w`), `${src}${n}.webp ${m.w}w`].join(', ')}" sizes="(max-width: 700px) 100vw, ${pct}vw"`
    : '';
}

// La galería se coloca sola: tamaños, lado y solapes salen del nombre del proyecto, así que
// cada uno tiene la suya y no cambia entre visitas. Devuelve un <figure> por foto.
// `rel` lleva a la raíz de la web; con `resized`, hay versiones pequeñas.
export function gallery(p, { rel, resized }) {
  const r = rng(p.slug), src = `${rel}projects/${p.slug}/img/`;
  return p.photos.map((n, i) => {
    const m = p.media[n];
    const landscape = !m.w || m.w >= m.h;
    // la primera, grande y a la derecha; las demás, de tamaños parecidos, a un lado y al otro
    const w = i === 0 ? 68 : Math.round(landscape ? 50 + r() * 14 : 34 + r() * 10);
    const x = i === 0 ? 1 : (i % 2 ? r() * 0.25 : 0.75 + r() * 0.25);
    const o = i === 0 ? 0 : Math.round(-9 + r() * 12);
    const size = m.w ? ` width="${m.w}" height="${m.h}"` : '';
    const media = m.video
      ? `<video src="${src}${n}.webm" autoplay loop muted playsinline${m.still ? ` poster="${src}${m.still}"` : ''}${size}></video>`
      : `<img src="${src}${n}.webp"${resized ? srcset(src, n, m, w) : ''} alt="${esc(p.title)}, ${i + 1}"${size}${i ? ' loading="lazy"' : ''}>`;
    return `<figure style="--w:${w}%;--x:${x.toFixed(2)};--o:${o}vw">${media}</figure>`;
  });
}
