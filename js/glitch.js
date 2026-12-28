/* El dibujo de la transición (js/transicion.js, la de la casa, lo usa si está):
   el glitch. Al irse, la página se borra a bloques, del color del fondo, hasta
   quedar en blanco (en negro, si está en oscuro); al llegar, los bloques se van
   igual. Por el borde van brillos, los del rastro del ratón (js/main.js), que crecen
   y se apagan a su paso: del color del proyecto al entrar o salir de uno y, en lo
   demás, de los colores de todos; de claro a oscuro, blancos y negros. Si la espera en blanco se alarga, sale el loader (css/style.css).

   El orden de los bloques dice qué cambia (ORDEN), siempre con el borde roto,
   porque cada uno se adelanta o se atrasa un poco al azar:
     onda     del punto que se ha tocado hacia fuera: a otra página y al cambiar de
              claro a oscuro, que no cambia de página (lo llama js/main.js)
     idioma   de izquierda a derecha, como se lee */
window.dibujo = (() => {
  const W = 16, H = 32;                 // px de un bloque
  const TAPAR = 700, DESTAPAR = 900;    // ms
  const FILO = 0.3;                     // qué parte de ese tiempo dura un brillo
  const ESPERA = 2500;                  // ms que se espera, como mucho, a que llegue la página nueva

  const veil = document.createElement('canvas');
  veil.className = 'veil';
  veil.setAttribute('aria-hidden', 'true');
  document.body.append(veil);
  const ctx = veil.getContext('2d');

  // un color de CSS (var(), color-mix…) en rgb: lo que entienden el canvas y la página nueva
  const rgb = (v) => { veil.style.color = v; return getComputedStyle(veil).color; };

  // Los colores de los brillos, según dónde está `el`: en un proyecto o en su enlace del árbol,
  // el suyo (--k); en lo demás, los de todos (--colores, build/pagina.mjs), aclarados en oscuro
  // como --k
  function colores(el) {
    const css = getComputedStyle(el), todos = css.getPropertyValue('--colores').trim();
    if (!todos) return [rgb(css.getPropertyValue('--k'))];
    const oscuro = document.documentElement.dataset.theme === 'dark';
    return todos.split(',').map((c) => rgb(oscuro ? `color-mix(in srgb, ${c} 50%, #fff)` : c));
  }

  // cuándo le toca a un bloque (de 0 a 1, más un poco de azar): `x`, `y`, su sitio en px
  const ORDEN = {
    onda: (x, y, d) => Math.hypot(x - d.x, y - d.y) / Math.hypot(innerWidth, innerHeight) + Math.random() * 0.12,
    idioma: (x) => x / innerWidth + Math.random() * 0.3,
  };

  // La pantalla en casillas de ancho×alto, cada una con su puesto `p` (de 0 a 1) en el orden de
  // `d.tipo` y su azar fijo `s`
  function rejilla(ancho, alto, d) {
    const l = [];
    for (let y = 0; y < innerHeight; y += alto) for (let x = 0; x < innerWidth; x += ancho) l.push({ x, y, s: Math.random(), t: ORDEN[d.tipo](x, y, d) });
    l.sort((a, b) => a.t - b.t).forEach((c, i) => { c.p = i / l.length; });
    return l;
  }

  // de 0 a 1, despacio, deprisa, despacio
  const curva = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

  let encendido = false;   // el canvas tapa algo, o está en ello
  let cambiando = false;   // un cambio sin salir de la página (aqui): no se atiende ningún clic hasta que acabe

  // se ponen (on) o se quitan todos los bloques, en `ms`. `d`, los datos: tipo (de ORDEN),
  // x e y (de dónde sale la onda), bg (el fondo, si no es el de ahora) y brillos (sus
  // colores; sin ellos, no hay)
  function run(on, d, ms) {
    encendido = true;
    const dpr = devicePixelRatio || 1, w = innerWidth, h = innerHeight;
    veil.width = w * dpr;
    veil.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textBaseline = 'top';
    const fondo = d.bg || rgb('var(--bg)'), filo = d.brillos ? FILO : 0;
    const bloques = rejilla(W, H, d);
    const brillos = filo ? rejilla(16, 18, d).filter((c) => c.s < 0.42) : [];
    for (const c of brillos) c.color = d.brillos[Math.floor(Math.random() * d.brillos.length)];

    // un cuadro, en el momento `t` (de 0 a 1). La onda va de `cola` a `punta`; los bloques
    // cambian a mitad y los brillos, por toda ella
    const cuadro = (t) => {
      const punta = curva(t / (1 - filo)), cola = curva((t - filo) / (1 - filo)), mitad = (punta + cola) / 2;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = fondo;
      for (const c of bloques) if (t < 1 ? (c.p < mitad) === on : on) ctx.fillRect(c.x, c.y, W, H);
      for (const c of brillos) {
        if (c.p < cola || c.p >= punta) continue;
        const f = Math.sin(Math.PI * ((punta - c.p) / (punta - cola)));   // 1 en mitad de la onda, 0 en los bordes
        // de claro a oscuro, los que van por delante pisan aún el fondo de antes: del color del nuevo
        ctx.fillStyle = on && d.bg && c.p >= mitad ? d.bg : c.color;
        ctx.font = `${11 + Math.floor(c.s * 20)}px Times, serif`;
        ctx.fillText('··⋆✧✦'[Math.min(4, Math.floor(f * 5))], c.x, c.y);
      }
    };
    cuadro(0);   // al quitar, empieza todo tapado, en el mismo instante en que se quita .tapada
    const t0 = performance.now();
    return new Promise((end) => {
      const frame = (now) => {
        const t = Math.max(0, Math.min(1, (now - t0) / ms));
        cuadro(t);
        if (t < 1) return requestAnimationFrame(frame);
        if (!on) { veil.width = veil.height = 0; encendido = false; }   // sin nada que tapar, el canvas no ocupa memoria
        end();
      };
      requestAnimationFrame(frame);
    });
  }

  // Un cambio sin salir de la página: se tapa, `cambiar()` y se destapa. A media transición
  // entre páginas, cambia sin dibujo.
  async function aqui(d, cambiar) {
    if (encendido || document.documentElement.classList.contains('tapada')) return cambiar();
    cambiando = true;
    await run(true, d, TAPAR);
    cambiar();
    await run(false, d, DESTAPAR);
    cambiando = false;
  }

  // dónde se ha tocado, en el último clic; null si ha sido con el teclado (detail, 0)
  let toque = null;
  document.addEventListener('click', (e) => {
    if (cambiando) { e.preventDefault(); e.stopPropagation(); return; }   // también los del teclado
    toque = e.detail ? { x: e.clientX, y: e.clientY } : null;
  }, true);

  // de dónde sale la onda: de donde se ha tocado; con el teclado, del centro de lo pulsado (`el`);
  // con atrás y adelante (sin `el`), del centro de la pantalla
  function centro(el) {
    if (!el) return { x: innerWidth / 2, y: innerHeight / 2 };
    if (toque) return toque;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  return {
    // `carga` es el color del loader: el de los brillos o, si son varios, un degradado
    datos(de, a, enlace) {
      // con atrás a la lista, los del proyecto del que se viene: los de su enlace en el árbol
      const viene = de && [...document.querySelectorAll('.tree a')].find((l) => l.href === String(de));
      const brillos = colores(enlace || viene || document.documentElement);
      return {
        url: enlace && a.href,   // con atrás y adelante ya se está en ella
        brillos,
        carga: brillos.length > 1 ? `linear-gradient(90deg, ${brillos})` : brillos[0],
        tipo: enlace?.hreflang ? 'idioma' : 'onda',
        ...centro(enlace),
      };
    },
    // La página nueva se pide mientras se tapa, y hasta que llega no se cambia: Safari congela la
    // pantalla al irse, y el loader (.cargando) no saldría. Si falla, se va igual.
    async tapar(d) {
      const llega = d.url && fetch(d.url).then((r) => r.text()).catch(() => {});
      await run(true, d, TAPAR);
      if (!llega) return;
      document.documentElement.style.setProperty('--carga', d.carga);
      document.documentElement.classList.add('cargando');
      await Promise.race([llega, new Promise((fin) => setTimeout(fin, ESPERA))]);
    },
    destapar: (d) => run(false, d, DESTAPAR),
    // De claro a oscuro: los bloques salen de donde se toca, ya con el fondo nuevo, y los brillos,
    // al contrario de lo que tienen debajo: blancos sobre negro y negros sobre blanco
    modo(boton, cambiar) {
      const root = document.documentElement;
      // el fondo nuevo: se pone el modo, se lee y se quita, sin que llegue a pintarse
      const antes = root.dataset.theme;
      root.dataset.theme = antes === 'dark' ? 'light' : 'dark';
      const d = { tipo: 'onda', ...centro(boton), bg: rgb('var(--bg)'), brillos: [rgb('var(--fg)')] };
      root.dataset.theme = antes;
      return aqui(d, cambiar);
    },
    // El idioma en una página que es la misma para todos (el blog)
    idioma: (cambiar) => aqui({ tipo: 'idioma', brillos: colores(document.documentElement) }, cambiar),
  };
})();
