// Los dibujos de texto de la web (braille y estrellas): texto → HTML.
// Un dibujo es un .txt: los generales, en assets/ascii/; el de un proyecto, en su carpeta.
import { esc } from './texto.mjs';

// azar que no cambia entre visitas: sale del nombre (del proyecto, de la página)
export function rng(seed) {
  let a = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Un dibujo en la página. El tamaño, en caracteres, lo usa el CSS para que un fondo
// llene la pantalla (.bg). Las luces de Navidad las pone js/main.js: cada carácter
// se apaga y se enciende por su cuenta. Sin JS, el dibujo se ve quieto.
export function ascii(text, cls) {
  const rows = text.replace(/\n+$/, '').split('\n');
  const cols = Math.max(...rows.map((r) => [...r].length));
  return `<div class="ascii ${cls}" style="--cols:${cols};--rows:${rows.length}" aria-hidden="true"><pre>${esc(rows.join('\n'))}</pre></div>`;
}

// Un cielo de estrellas; `seed` decide dónde caen. Los huecos, en braille vacío: mide
// siempre lo mismo y las estrellas llenan la pantalla.
export function stars(seed, cols = 110, rows = 56) {
  const r = rng(seed), chars = '✦*°,..··';
  const row = () => Array.from({ length: cols }, () => (r() < 0.012 ? chars[Math.floor(r() * chars.length)] : '⠀')).join('');
  return ascii(Array.from({ length: rows }, row).join('\n'), 'stars');
}

// Las alas, partidas por la mitad: cada una aletea por su lado (css/style.css).
export function wings(drawing) {
  const rows = drawing.split('\n'), half = rows[0].length / 2;
  const wing = (side, part) => ascii(rows.map(part).join('\n'), `wing wing-${side}`);
  return `<div class="wings" aria-hidden="true">${wing('l', (r) => r.slice(0, half))}${wing('r', (r) => r.slice(half))}</div>`;
}

// Un dibujo repetido por la pantalla, cada uno en su sitio y a su tamaño (de 5 a 9 px por
// letra); `seed` decide cuáles. js/main.js los echa a volar; sin JS, se ven quietos.
export function bandada(drawing, seed, n = 12) {
  const r = rng(seed), entre = (a, b) => (a + r() * (b - a)).toFixed(1);
  const uno = () => `<pre style="left:${entre(5, 95)}%;top:${entre(15, 85)}%;font-size:${entre(5, 9)}px">${esc(drawing.replace(/\n+$/, ''))}</pre>`;
  return `<div class="bandada" aria-hidden="true">${Array.from({ length: n }, uno).join('')}</div>`;
}
