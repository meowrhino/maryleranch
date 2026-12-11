// Los dibujos de texto de la web (braille y estrellas) y sus «luces de Navidad».
// Un dibujo es un .txt: los generales, en assets/ascii/; el de un proyecto, en su carpeta.
import fs from 'node:fs';
import path from 'node:path';
import { esc } from './texto.mjs';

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

// Un dibujo en la página. El tamaño, en caracteres, lo usa el CSS para que un fondo
// llene la pantalla (.bg). Las luces de Navidad las pone js/main.js: cada carácter
// se apaga y se enciende por su cuenta. Sin JS, el dibujo se ve quieto.
export function ascii(text, cls) {
  const rows = text.replace(/\n+$/, '').split('\n');
  const cols = Math.max(...rows.map((r) => [...r].length));
  return `<div class="ascii ${cls}" style="--cols:${cols};--rows:${rows.length}" aria-hidden="true"><pre>${esc(rows.join('\n'))}</pre></div>`;
}

function stars(seed, cols = 110, rows = 56) {
  const r = rng(seed), chars = '✦*°,..··';
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => (r() < 0.012 ? chars[Math.floor(r() * chars.length)] : ' ')).join('')).join('\n');
}
// los huecos, en braille vacío: mide siempre lo mismo y las estrellas llenan la pantalla
export const starsHtml = (seed) => ascii(stars(seed).replaceAll(' ', '⠀'), 'stars');

export function wingsHtml() {
  const WINGS = drawing('wings').split('\n'), half = WINGS[0].length / 2;
  const wing = (side, rows) => ascii(rows.join('\n'), `wing wing-${side}`);
  return `<div class="wings" aria-hidden="true">${wing('l', WINGS.map((r) => r.slice(0, half)))}${wing('r', WINGS.map((r) => r.slice(half)))}</div>`;
}
