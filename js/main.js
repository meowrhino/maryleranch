// Lo poco que hace falta en el navegador. Sin esto la web se lee igual.
const root = document.documentElement;

// claro / oscuro, con su transición (js/glitch.js)
document.getElementById('theme')?.addEventListener('click', (e) => window.dibujo.modo(e.currentTarget, () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
}));

// Los dibujos, como luces de Navidad: cada carácter va en su <i> y es una bombilla.
// Casi todas están quietas; cada poco se apagan unas cuantas al azar y al rato vuelven
// (css/style.css, .ascii i.off). Así cada una va por su cuenta sin animar miles a la vez.
const bombillas = [];
for (const pre of document.querySelectorAll('.ascii pre')) {
  pre.innerHTML = pre.textContent.replace(/[^\s\u2800]/gu, (ch) => `<i>${ch === '<' ? '&lt;' : ch === '&' ? '&amp;' : ch}</i>`);
  bombillas.push(...pre.children);
}
const CADA = 150;      // ms entre tandas
const TANDA = 0.012;   // parte de las bombillas que se apaga en cada tanda
if (bombillas.length) setInterval(() => {
  if (document.hidden) return;
  for (let n = Math.ceil(bombillas.length * TANDA); n--;) {
    const b = bombillas[Math.floor(Math.random() * bombillas.length)];
    if (b.classList.contains('off')) continue;
    b.classList.add('off');
    setTimeout(() => b.classList.remove('off'), 700 + Math.random() * 1800);
  }
}, CADA);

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

// el navicon: una estrellita que va cambiando. El SVG es el del build (build/pagina.mjs,
// favicon), con su color: aquí solo se cambia el carácter
const icon = document.querySelector('link[rel="icon"]');
const ESTRELLAS = ['✦', '✧', '⋆', '·', '⋆', '✧'];
let n = 0;
if (icon) {
  const svg = decodeURIComponent(icon.href.slice(icon.href.indexOf(',') + 1));
  setInterval(() => {
    if (document.hidden) return;
    icon.href = 'data:image/svg+xml,' + encodeURIComponent(svg.replace(/>[^<]*<\/text>/, `>${ESTRELLAS[++n % ESTRELLAS.length]}</text>`));
  }, 900);
}
