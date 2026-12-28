// Las fotos de un proyecto → HTML.
import { esc } from './texto.mjs';

// las versiones pequeñas de una foto (px de ancho), para que el móvil no baje la de 2000:
// las hace el build con sharp, como img/<n>-<ancho>.webp
export const smaller = (m) => [800, 1200].filter((w) => !m.video && w < m.w);

// una foto apaisada va de lado a lado; una vertical o casi cuadrada, entera en la pantalla
const wide = (m) => !m.w || m.w / m.h >= 1.3;

// lo que ocupa en pantalla: el ancho de la página o, si es vertical, 85 % del alto (css/style.css, .gallery)
function srcset(src, n, m) {
  const small = smaller(m);
  return small.length
    ? ` srcset="${[...small.map((w) => `${src}${n}-${w}.webp ${w}w`), `${src}${n}.webp ${m.w}w`].join(', ')}" sizes="${wide(m) ? '92vw' : `min(92vw, ${Math.round(85 * m.w / m.h)}vh)`}"`
    : '';
}

// Una foto debajo de otra, centradas y sin pisarse. Devuelve un <figure> por foto; las
// verticales, con su proporción (--r) para que el CSS las meta enteras en la pantalla.
// `rel` lleva a la raíz de la web; con `resized`, hay versiones pequeñas.
export function gallery(p, { rel, resized }) {
  const src = `${rel}projects/${p.slug}/img/`;
  return p.photos.map((n, i) => {
    const m = p.media[n];
    const size = m.w ? ` width="${m.w}" height="${m.h}"` : '';
    const media = m.video
      ? `<video src="${src}${n}.webm" autoplay loop muted playsinline${m.still ? ` poster="${src}${m.still}"` : ''}${size}></video>`
      : `<img src="${src}${n}.webp"${resized ? srcset(src, n, m) : ''} alt="${esc(p.title)}, ${i + 1}"${size}${i ? ' loading="lazy"' : ''}>`;
    return `<figure${!wide(m) ? ` style="--r:${(m.w / m.h).toFixed(3)}"` : ''}>${media}</figure>`;
  });
}
