// Lo poco que hace falta en el navegador. Sin esto la web se lee igual.
const root = document.documentElement;

// claro / oscuro
document.getElementById('theme')?.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

// Los dibujos, como luces de Navidad: cada carácter cae al azar en una de CAPAS capas
// iguales superpuestas, y cada capa se apaga y se enciende a su ritmo. Con tantas
// capas, los vecinos casi nunca van juntos: cada puntito parece ir por su cuenta.
// (Un elemento por carácter serían miles animándose a la vez; así son doce.)
const CAPAS = 12;
const hueco = (ch) => ch === ' ' || ch === '\u2800';
for (const d of document.querySelectorAll('.ascii')) {
  const viejas = [...d.children].map((p) => p.textContent.split('\n').map((r) => [...r]));
  const out = Array.from({ length: CAPAS }, () => []);
  viejas[0].forEach((fila, r) => {
    const lineas = out.map(() => '');
    fila.forEach((ch, c) => {
      const de = viejas.find((l) => !hueco(l[r][c]));
      const k = de ? Math.floor(Math.random() * CAPAS) : -1;
      lineas.forEach((_, i) => (lineas[i] += i === k ? de[r][c] : de ? '\u2800' : ch));
    });
    lineas.forEach((l, i) => out[i].push(l));
  });
  d.replaceChildren(...out.map((filas) => {
    const p = document.createElement('pre');
    p.textContent = filas.join('\n');
    p.style.animationDuration = 2.5 + Math.random() * 5 + 's';
    p.style.animationDelay = -Math.random() * 8 + 's';
    return p;
  }));
}

// la foto más cerca del centro de la pantalla coge color
const figs = [...document.querySelectorAll('.gallery figure')];
let waiting = false;
function color() {
  waiting = false;
  let best = null, min = Infinity;
  for (const f of figs) {
    const r = f.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
    if (d < min) { min = d; best = f; }
  }
  for (const f of figs) f.classList.toggle('on', f === best);
}
if (figs.length) {
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(color); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('load', ask);
  color();
}

// el ratón deja un rastro de burbujitas y estrellitas (solo con ratón)
const BURBUJAS = ['°', '·', '✦', '✧', '⋆', 'o', '*'];
let last = [0, 0];
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || Math.hypot(e.clientX - last[0], e.clientY - last[1]) < 28) return;
  last = [e.clientX, e.clientY];
  const s = document.createElement('span');
  s.className = 'rastro';
  s.textContent = BURBUJAS[Math.floor(Math.random() * BURBUJAS.length)];
  s.style.left = e.clientX + 10 + Math.random() * 10 + 'px';
  s.style.top = e.clientY + 10 + Math.random() * 10 + 'px';
  s.addEventListener('animationend', () => s.remove());
  document.body.append(s);
});

// el navicon: una estrellita que va cambiando
const icon = document.querySelector('link[rel="icon"]');
const ESTRELLAS = ['✦', '✧', '⋆', '·', '⋆', '✧'];
let n = 0;
if (icon) setInterval(() => {
  const c = getComputedStyle(root).getPropertyValue('--c').trim() || '#00f';
  icon.href = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text x='50' y='78' font-size='90' text-anchor='middle' fill='${c}'>${ESTRELLAS[++n % ESTRELLAS.length]}</text></svg>`);
}, 900);
