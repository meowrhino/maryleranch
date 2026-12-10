// Píxeles en gris (0 negro – 255 blanco) → texto braille (U+2800–28FF).
// Cada carácter son 2×4 puntos; se enciende el punto donde el píxel es oscuro.
// Sin dependencias: lo usa el build (con sharp) y vale tal cual en el navegador (con canvas).
const BIT = [[0x01, 0x08], [0x02, 0x10], [0x04, 0x20], [0x40, 0x80]];

export function braille(gray, w, h, { threshold = 128, invert = false, dither = true } = {}) {
  const px = Float32Array.from(gray);
  const rows = [];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x, on = px[i] < threshold, err = px[i] - (on ? 0 : 255);
      px[i] = on ? 0 : 255;
      if (!dither) continue; // Floyd–Steinberg: el error se reparte a los vecinos
      if (x + 1 < w) px[i + 1] += err * 7 / 16;
      if (y + 1 < h) {
        if (x > 0) px[i + w - 1] += err * 3 / 16;
        px[i + w] += err * 5 / 16;
        if (x + 1 < w) px[i + w + 1] += err / 16;
      }
    }
  }
  for (let cy = 0; cy + 4 <= h; cy += 4) {
    let row = '';
    for (let cx = 0; cx + 2 <= w; cx += 2) {
      let bits = 0;
      for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 2; dx++)
        if ((px[(cy + dy) * w + cx + dx] === 0) !== invert) bits |= BIT[dy][dx];
      row += String.fromCharCode(0x2800 + bits);
    }
    rows.push(row);
  }
  return rows.join('\n');
}
