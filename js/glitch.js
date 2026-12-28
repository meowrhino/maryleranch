/* El dibujo de la transición (js/transicion.js, la de la casa, lo usa si está):
   el glitch. Al irse, la página se borra a bloques, del color del fondo, hasta
   quedar en blanco (en negro, si está en oscuro); al llegar, los bloques se van
   igual. El borde de la onda va encendido, del color del proyecto: cada bloque pasa
   por él antes de quedarse en blanco o de irse. Si la espera en blanco se alarga, sale el loader (css/style.css).

   El orden de los bloques dice qué cambia (ORDEN), siempre con el borde roto,
   porque cada uno se adelanta o se atrasa un poco al azar:
     onda     del punto que se ha tocado hacia fuera: a otra página y al cambiar de
              claro a oscuro, que no cambia de página (lo llama js/main.js)
     idioma   de izquierda a derecha, como se lee */
window.dibujo = (() => {
  const W = 16, H = 32;                 // px de un bloque
  const TAPAR = 900, DESTAPAR = 1100;   // ms
  const FILO = 0.16;                    // qué parte de ese tiempo está encendido un bloque

  const veil = document.createElement('canvas');
  veil.className = 'veil';
  veil.setAttribute('aria-hidden', 'true');
  document.body.append(veil);
  const ctx = veil.getContext('2d');

  // un color de CSS (var(), color-mix…) en rgb: lo que entienden el canvas y la página nueva
  const rgb = (v) => { veil.style.color = v; return getComputedStyle(veil).color; };

  // cuándo le toca a un bloque (de 0 a 1, más un poco de azar): `x`, `y`, su sitio en px
  const ORDEN = {
    onda: (x, y, d) => Math.hypot(x - d.x, y - d.y) / Math.hypot(innerWidth, innerHeight) + Math.random() * 0.12,
    idioma: (x) => x / innerWidth + Math.random() * 0.3,
  };

  let cols = 0, encendido = false;   // encendido: el canvas tapa algo, o está en ello
  function size() {
    const d = devicePixelRatio || 1;
    veil.width = innerWidth * d;
    veil.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    cols = Math.ceil(innerWidth / W);
    return cols * Math.ceil(innerHeight / H);
  }

  // se ponen (on) o se quitan todos los bloques, en `ms`. `d`, los datos: tipo (de ORDEN),
  // x e y (de dónde sale la onda) bg (el fondo, si no es el de ahora)
  // y carga (el color del borde; sin él, no hay borde)
  function run(on, d, ms) {
    encendido = true;
    const n = size(), cuando = ORDEN[d.tipo];
    const turno = Array.from({ length: n }, (_, i) => cuando((i % cols) * W, Math.floor(i / cols) * H, d));
    const order = [...turno.keys()].sort((a, b) => turno[a] - turno[b]);
    const fondo = d.bg || rgb('var(--bg)'), filo = d.carga ? FILO : 0;
    ctx.fillStyle = fondo;
    // quitar empieza con todo tapado, en el mismo instante en que se quita .tapada
    if (!on) ctx.fillRect(0, 0, innerWidth, innerHeight);
    const pinta = (i, color) => {   // sin color, lo quita
      const bloque = [(i % cols) * W, Math.floor(i / cols) * H, W, H];
      ctx.fillStyle = color;
      if (color) ctx.fillRect(...bloque); else ctx.clearRect(...bloque);
    };
    // cuántos bloques tocan ya: despacio, deprisa, despacio
    const hasta = (t) => { t = Math.max(0, Math.min(1, t)); return Math.round(n * t * t * (3 - 2 * t)); };
    let lit = 0, done = 0;   // encendidos y acabados: los segundos van detrás, a FILO de distancia
    const t0 = performance.now();
    return new Promise((end) => {
      const frame = (now) => {
        const t = (now - t0) / ms;
        if (filo) for (const a = hasta(t / (1 - filo)); lit < a; lit++) pinta(order[lit], d.carga);
        for (const b = hasta((t - filo) / (1 - filo)); done < b; done++) pinta(order[done], on ? fondo : null);
        if (t < 1) return requestAnimationFrame(frame);
        if (!on) { veil.width = veil.height = 0; encendido = false; }   // sin nada que tapar, el canvas no ocupa memoria
        end();
      };
      requestAnimationFrame(frame);
    });
  }

  // dónde se ha tocado, en el último clic; null si ha sido con el teclado (detail, 0)
  let toque = null;
  document.addEventListener('click', (e) => { toque = e.detail ? { x: e.clientX, y: e.clientY } : null; }, true);

  // de dónde sale la onda: de donde se ha tocado; con el teclado, del centro de lo pulsado (`el`);
  // con atrás y adelante (sin `el`), del centro de la pantalla
  function centro(el) {
    if (!el) return { x: innerWidth / 2, y: innerHeight / 2 };
    if (toque) return toque;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  return {
    // `carga` es el color del borde y del loader: el de adonde se va (el del proyecto, si se pulsa en el
    // árbol; si no, el de esta página)
    datos: (de, a, enlace) => ({
      carga: rgb(enlace ? getComputedStyle(enlace).getPropertyValue('--k') : 'var(--k)'),
      tipo: enlace?.hreflang ? 'idioma' : 'onda',
      ...centro(enlace),
    }),
    tapar: (d) => run(true, d, TAPAR),
    destapar: (d) => run(false, d, DESTAPAR),
    // De claro a oscuro sin cambiar de página: los bloques salen de donde se toca con el fondo nuevo y,
    // con todo tapado, `cambiar()` lo pone de verdad. A media transición entre páginas, cambia
    // sin dibujo.
    async modo(boton, cambiar) {
      const root = document.documentElement;
      if (encendido || root.classList.contains('tapada')) return cambiar();
      // el fondo nuevo: se pone el modo, se lee y se quita, sin que llegue a pintarse
      const antes = root.dataset.theme;
      root.dataset.theme = antes === 'dark' ? 'light' : 'dark';
      const d = { tipo: 'onda', ...centro(boton), bg: rgb('var(--bg)') };
      root.dataset.theme = antes;
      veil.style.pointerEvents = 'auto';   // ni un clic hasta que acabe
      await run(true, d, TAPAR);
      cambiar();
      await run(false, d, DESTAPAR);
      veil.style.pointerEvents = '';
    },
  };
})();
