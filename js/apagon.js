/* El dibujo de la transición (js/transicion.js, la de la casa, lo usa si está):
   el apagón. Al irse, la pantalla se llena de caracteres de braille enteros (⣿)
   que se encienden de uno en uno, como las luces de los dibujos; del color de
   adonde se va (el del proyecto, si se pulsa en el árbol; si no, el de esta
   página). Al llegar, se apagan igual.

   Los puntos son siempre los mismos; el orden dice qué cambia (ORDEN):
     pagina   al azar
     idioma   de izquierda a derecha, como se lee
     modo     en onda, desde el botón light/dark. No cambia de página: lo llama js/main.js

   Tapada del todo es una rejilla de puntos, cada P px: la misma que pinta el CSS
   mientras la página nueva espera (css/style.css, .tapada body::before), así que
   el cambio de una página a otra no se ve. */
window.dibujo = (() => {
  const P = 8;                          // px entre punto y punto (un carácter: 2 × 4 puntos)
  const R = 1.5;                        // radio de un punto
  const TAPAR = 450, DESTAPAR = 600;    // ms

  const veil = document.createElement('canvas');
  veil.className = 'veil';
  veil.setAttribute('aria-hidden', 'true');
  document.body.append(veil);
  const ctx = veil.getContext('2d');

  // un color de CSS (var(), color-mix…) en rgb: lo que entienden el canvas y la página nueva
  const rgb = (v) => { veil.style.color = v; return getComputedStyle(veil).color; };

  // cuándo le toca a un carácter (de 0 a 1, más un poco de azar): `x`, `y`, su sitio en px
  const ORDEN = {
    pagina: () => Math.random(),
    idioma: (x) => x / innerWidth + Math.random() * 0.3,
    modo: (x, y, d) => Math.hypot(x - d.x, y - d.y) / Math.hypot(innerWidth, innerHeight) + Math.random() * 0.12,
  };

  let cols = 0, encendido = false;   // encendido: el canvas tapa algo, o está en ello
  function size() {
    const d = devicePixelRatio || 1;
    veil.width = innerWidth * d;
    veil.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    cols = Math.ceil(innerWidth / (2 * P));
    return cols * Math.ceil(innerHeight / (4 * P));
  }

  // un carácter: encendido, sus 8 puntos sobre el fondo; apagado, transparente
  function cell(i, on, color, bg) {
    const x = (i % cols) * 2 * P, y = Math.floor(i / cols) * 4 * P;
    if (!on) return ctx.clearRect(x, y, 2 * P, 4 * P);
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, 2 * P, 4 * P);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let a = 0; a < 2; a++) for (let b = 0; b < 4; b++) {
      const cx = x + (a + 0.5) * P, cy = y + (b + 0.5) * P;
      ctx.moveTo(cx + R, cy);
      ctx.arc(cx, cy, R, 0, 2 * Math.PI);
    }
    ctx.fill();
  }

  // se encienden (on) o se apagan todos, en `ms`. `d`, los datos: carga (el color), tipo (de
  // ORDEN), x e y (de dónde sale la onda) y bg (el fondo, si no es el de ahora)
  function run(on, d, ms) {
    encendido = true;
    const n = size(), color = d.carga, bg = d.bg || rgb('var(--bg)');
    const cuando = ORDEN[d.tipo] || ORDEN.pagina;
    const turno = Array.from({ length: n }, (_, i) => cuando((i % cols) * 2 * P, Math.floor(i / cols) * 4 * P, d));
    const order = [...turno.keys()].sort((a, b) => turno[a] - turno[b]);
    // apagar empieza con todo encendido, en el mismo instante en que se quita .tapada
    if (!on) for (const i of order) cell(i, true, color, bg);
    let done = 0;
    const t0 = performance.now();
    return new Promise((end) => {
      const frame = (now) => {
        const t = Math.min(1, (now - t0) / ms);
        const upto = Math.round(n * t * t * (3 - 2 * t));   // despacio, deprisa, despacio
        for (; done < upto; done++) cell(order[done], on, color, bg);
        if (t < 1) return requestAnimationFrame(frame);
        if (!on) { veil.width = veil.height = 0; encendido = false; }   // apagado, el canvas no ocupa memoria
        end();
      };
      requestAnimationFrame(frame);
    });
  }

  return {
    // `carga` es el color: del apagón, del loader y de la rejilla de la página nueva (el <head>)
    datos: (de, a, enlace) => ({
      carga: rgb(enlace ? getComputedStyle(enlace).getPropertyValue('--k') : 'var(--k)'),
      tipo: enlace?.hreflang ? 'idioma' : 'pagina',
    }),
    tapar: (d) => run(true, d, TAPAR),
    destapar: (d) => run(false, d, DESTAPAR),
    // De claro a oscuro sin cambiar de página: el modo nuevo sale del botón y, con todo tapado,
    // `cambiar()` lo pone de verdad. A media transición entre páginas, cambia sin dibujo.
    async modo(boton, cambiar) {
      if (encendido || document.documentElement.classList.contains('tapada')) return cambiar();
      const r = boton.getBoundingClientRect(), d = { tipo: 'modo', x: r.left + r.width / 2, y: r.top + r.height / 2 };
      // los colores del modo nuevo: se pone, se leen y se quita, sin que llegue a pintarse
      const root = document.documentElement, antes = root.dataset.theme;
      root.dataset.theme = antes === 'dark' ? 'light' : 'dark';
      d.carga = rgb('var(--k)'); d.bg = rgb('var(--bg)');
      root.dataset.theme = antes;
      veil.style.pointerEvents = 'auto';   // ni un clic hasta que acabe
      await run(true, d, TAPAR);
      cambiar();
      await run(false, d, DESTAPAR);
      veil.style.pointerEvents = '';
    },
  };
})();
