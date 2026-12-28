// Lo poco que hace falta en el navegador. Sin esto la web se lee igual.
const root = document.documentElement;

// El idioma. Cada página apunta el suyo; el blog y el 404, que son los mismos para todos, ponen
// la cabecera y el menú del último en que se estuvo (vienen en #idiomas, build/pagina.mjs), y
// ahí el botón del idioma los cambia sin salir de la página.
const header = document.querySelector('header'), nav = document.querySelector('nav');
const idiomas = JSON.parse(document.getElementById('idiomas')?.textContent || 'null');
const guarda = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const guardado = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
function pon(lang) {
  for (const [el, html] of [[header, idiomas[lang].header], [nav, idiomas[lang].nav]]) { el.innerHTML = html; el.lang = lang; }
}
function recuerda() {
  if (!idiomas) guarda('lang', root.lang);
  else if (Object.hasOwn(idiomas, guardado('lang'))) pon(guardado('lang'));
}
recuerda();
// con atrás, el navegador puede devolver la página tal como se dejó: se pone al día, y el tema también
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  root.dataset.theme = guardado('theme') || root.dataset.theme;
  recuerda();
});

header.addEventListener('click', (e) => {
  // claro / oscuro, con su transición (js/glitch.js)
  const tema = e.target.closest('#theme');
  if (tema) window.dibujo.modo(tema, () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    guarda('theme', root.dataset.theme);
  });
  const otro = idiomas && e.target.closest('a[hreflang]')?.hreflang;
  if (!otro || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();   // y js/transicion.js no se va
  window.dibujo.idioma(() => {
    pon(otro);
    guarda('lang', otro);
    header.querySelector('a[hreflang]').focus({ preventScroll: true });   // el botón es otro: que el teclado siga ahí
  });
});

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

// Las mariposas del contacto (bandada, build/dibujos.mjs): cada una vuela hacia un punto al azar
// y, al llegar, a otro. Aletean estrechándose y se inclinan hacia donde van; si pasan por donde
// el texto o por donde el ratón, se apartan
const texto = document.querySelector('.contact');
const bandada = [...document.querySelectorAll('.bandada pre')].filter((el) => el.offsetWidth);
if (bandada.length) {
  const azar = (a, b) => a + Math.random() * (b - a);
  const destino = (m) => { m.tx = azar(40, innerWidth - 40); m.ty = azar(100, innerHeight - 60); };
  const vuelan = bandada.map((el) => {
    const m = { el, x0: el.offsetLeft, y0: el.offsetTop, vx: 0, vy: 0, f: azar(0, 9) };   // f, para que no aleteen a la vez
    m.x = m.x0; m.y = m.y0;
    destino(m);
    return m;
  });
  let raton = null, antes = 0;
  addEventListener('pointermove', (e) => { raton = e.pointerType === 'mouse' ? [e.clientX, e.clientY] : null; });
  const cuadro = (t) => {
    const s = Math.min(50, t - antes) / 1000;   // segundos desde el cuadro de antes
    antes = t;
    const r = texto.getBoundingClientRect();
    const evita = [[r.left + r.width / 2, r.top + r.height / 2, 120], ...(raton ? [[...raton, 90]] : [])];   // x, y, radio
    for (const m of vuelan) {
      const lejos = Math.hypot(m.tx - m.x, m.ty - m.y);
      if (lejos < 20) destino(m);
      m.vx += ((m.tx - m.x) / (lejos || 1) * 110 - m.vx) * s * 1.6 + azar(-9, 9);
      m.vy += ((m.ty - m.y) / (lejos || 1) * 80 - m.vy) * s * 1.6 + azar(-9, 9);
      for (const [x, y, radio] of evita) {
        const d = Math.hypot(m.x - x, m.y - y) || 1;
        if (d < radio) { m.vx += (m.x - x) / d * 500 * s; m.vy += (m.y - y) / d * 500 * s; }
      }
      m.x += m.vx * s;
      m.y += m.vy * s;
      const giro = Math.max(-22, Math.min(22, m.vx / 5)), ala = [1, .62, .3, .62][Math.floor(t / 110 + m.f) % 4];
      m.el.style.transform = `translate(${m.x - m.x0}px, ${m.y - m.y0}px) rotate(${giro}deg) scaleX(${ala})`;
    }
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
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

// el navicon: la mariposa aletea. El SVG es el del build (build/pagina.mjs, favicon); aquí solo
// se estrecha y se ensancha
const icon = document.querySelector('link[rel="icon"]');
if (icon) {
  const abierta = icon.href, cerrada = abierta.replace(encodeURIComponent('scale(1 1)'), encodeURIComponent('scale(.55 1)'));
  setInterval(() => { if (!document.hidden) icon.href = icon.href === abierta ? cerrada : abierta; }, 900);
}
