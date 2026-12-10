// Los dibujos de texto de la web (braille y estrellas) y sus «luces de Navidad».
// Un dibujo es un .txt: los generales, en assets/ascii/; el de un proyecto, en su carpeta.
// ascii() lo reparte en capas y el CSS (.ascii) sube y baja la opacidad de cada una.
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.resolve(import.meta.dirname, '..', 'assets', 'ascii');
export const drawing = (name) => fs.readFileSync(path.join(DIR, `${name}.txt`), 'utf8').trimEnd();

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

// Luces de Navidad: el dibujo repartido en capas iguales; cada capa lleva solo
// sus caracteres y el CSS le sube y baja la opacidad a su ritmo.
// pick(fila, columna) dice en qué capa cae cada carácter.
export function ascii(text, cls, pick, n = 3) {
  const blank = '⠀';
  const rows = text.replace(/\n+$/, '').split('\n');
  const layers = Array.from({ length: n }, () => rows.map(() => ''));
  rows.forEach((row, r) => [...row].forEach((ch, c) => {
    const k = ch === blank || ch === ' ' ? -1 : pick(r, c) % n;
    layers.forEach((l, i) => (l[r] += i === k ? ch : blank));
  }));
  // el tamaño, en caracteres: el CSS lo usa para que un fondo llene la pantalla (.bg)
  const cols = Math.max(...rows.map((r) => [...r].length));
  return `<div class="ascii ${cls}" style="--cols:${cols};--rows:${rows.length}" aria-hidden="true">${layers.map((l) => `<pre>${l.join('\n')}</pre>`).join('')}</div>`;
}
export const randomPick = (seed) => { const r = rng(seed); return () => Math.floor(r() * 3); };
// olitas: franjas en diagonal, con un poco de ruido en el borde
export const wavePick = (seed) => { const r = rng(seed); return (row, col) => Math.floor((row + col * 0.5 + r() * 3) / 6); };


function stars(seed, cols = 110, rows = 56) {
  const r = rng(seed), chars = '✦*°,..··';
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => (r() < 0.012 ? chars[Math.floor(r() * chars.length)] : ' ')).join('')).join('\n');
}
// los huecos, en braille vacío: mide siempre lo mismo y las estrellas llenan la pantalla
export const starsHtml = (seed) => ascii(stars(seed).replaceAll(' ', '⠀'), 'stars', randomPick(seed));

export function wingsHtml() {
  const WINGS = drawing('wings').split('\n'), half = WINGS[0].length / 2;
  const wing = (side, rows) => ascii(rows.join('\n'), `wing wing-${side}`, randomPick(side));
  return `<div class="wings" aria-hidden="true">${wing('l', WINGS.map((r) => r.slice(0, half)))}${wing('r', WINGS.map((r) => r.slice(half)))}</div>`;
}
