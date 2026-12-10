import assert from 'node:assert';
import { braille } from './braille.mjs';
const B = 0, W = 255;
assert.equal(braille(new Array(8).fill(W), 2, 4), '⠀');            // todo blanco: vacío
assert.equal(braille(new Array(8).fill(B), 2, 4), '⣿');            // todo negro: los 8 puntos
assert.equal(braille(new Array(8).fill(B), 2, 4, { invert: true }), '⠀');
assert.equal(braille([B, W, W, W, W, W, W, W], 2, 4, { dither: false }), '⠁'); // arriba izquierda
assert.equal(braille([W, W, W, W, W, W, W, B], 2, 4, { dither: false }), '⢀'); // abajo derecha
assert.equal(braille(new Array(64).fill(W), 4, 16).split('\n').length, 4);     // 16 px de alto: 4 filas
console.log('braille ok');
