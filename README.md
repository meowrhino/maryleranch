# maryleranch

Web de Mary LeRanch. Receta de la casa (`meowrhino/JAMstack`): un proyecto por carpeta,
HTML estático generado en `dist/`, publicado por la Action en
<https://meowrhino.github.io/maryleranch/> (sin indexar hasta tener dominio).

```
data/site.json        lo general, el menú y la lista de proyectos, en orden
data/about.json       bio y CV, por idioma
projects/<slug>/      project.json + img/1.webp… (imgToWeb)
schema/               un JSON Schema por tipo: VS Code avisa y el build valida con él (build/validar.mjs)
assets/ascii/         los dibujos braille (alas, ornamento, enredadera, destello, mariposas, mariposita), como texto
fonts/                braille.woff2, el braille como puntos, igual en todos los sistemas (manus/fuente-braille.py);
                      new-rocker.woff2 (OFL, alfabeto latino), el nombre de Mary
build/build.mjs       lee el disco, hace las fotos pequeñas y escribe dist/   npm run dev → http://localhost:8000
build/preview.mjs     la vista previa con Live Server (index.html): pinta ?p=/en/about/ sin build
build/datos.mjs       lee y comprueba los datos; build/paginas.mjs, las páginas. Los dos de arriba usan
                      los mismos: ningún módulo salvo build.mjs (y serve.mjs) toca el disco
_headers              la caché, en Cloudflare
.cache/               lo que hace sharp (fotos de 800 y 1200 px para srcset, og), fuera de git
```

- **Fondos**: home, estrellas y alas; contacto, estrellas y mariposas que vuelan (`bandada`); proyectos, el árbol (menos las mariposas, del Figma);
  about, las mariposas (`butterflies`), pequeñas, y una mariposita
  (`butterfly`) entre los apartados del CV. Blog, la enredadera (`vine`); 404, el destello (`sparkle`); cada proyecto, el suyo, que mandó
  Mary, en `projects/<slug>/background.txt`; si no tiene, las mariposas.
  Para poner otro: pegar el texto (de [imgToBraille](https://meowrhino.github.io/imgToBraille/),
  [emojicombos](https://emojicombos.com/ascii-art) o hecho a mano) en ese archivo.
  El fondo sale entero y centrado, lo más grande que quepa. Todo el código de dibujos, en `build/dibujos.mjs`.
- **Luces**: `js/main.js` mete cada carácter de cada dibujo en un `<i>` y cada 150 ms apaga unos pocos al azar
  (`.ascii i.off`), que vuelven al rato. Cada uno va por su cuenta; sin JS, el dibujo se ve quieto.
- **Transición**: la de la casa (`css/transicion.css`, `js/transicion.js`, copiados de almarbra) con su dibujo,
  el **glitch** (`js/glitch.js`): la página se borra a bloques, con brillos por el borde (del color del proyecto al
  entrar o salir de uno; en lo demás, de los colores de todos; de claro a oscuro, blancos y negros),
  hasta quedar en blanco, y la nueva sale igual. A otra
  página y de claro a oscuro, en onda desde el punto que se toca; al cambiar de idioma, de izquierda a derecha. El loader,
  la mariposa del about (`butterfly`) rompiéndose a saltos, en `css/style.css`.
- **Cabecera**, pequeña y en gris (menos el nombre), igual en todos los tamaños: a la izquierda, un icono (luna o sol) para claro y oscuro; en el centro,
  el nombre; a la derecha, el idioma en el que se está; al pulsarlo, el siguiente. El menú, abajo a la derecha,
  menos en los proyectos, el about y el contacto, que acaban en «volver» (`volver` en `build/paginas.mjs`).
  El blog es una sola página, con los posts en el idioma en que se escriban, pero su cabecera y su menú salen en
  el último idioma en que se estuvo (`localStorage`, `js/main.js`); el tema, igual en toda la web.
- **Aire**: `--aire` (arriba y abajo de lo que se lee, como en estructuras3000) y `--entre` (entre foto y foto),
  al principio de `css/style.css`; en el móvil, menos.
- **Galería**: una foto debajo de otra, centradas: las apaisadas, de lado a lado; las verticales, enteras (85 % del alto);
  en el JSON solo va la lista de fotos. Un vídeo en bucle es `N.webm` (+ `N.poster.webp`) y se pone igual.
- **Árbol**: el título de cada proyecto cae en una rama por su orden en `site.json` (`BRANCHES`, en `build/paginas.mjs`).
- **Color**: `color` en cada `project.json`: título, cursor, rastro y navicon (la mariposa del loader;
  sin proyecto, negra o blanca, según la pestaña).

- **Blog**: como el de lasadcum (JAMstack, patrones §10b). En github.io salen los posts de
  `data/blog-ejemplo.json`; en Cloudflare, `worker/index.mjs` pone los de verdad (D1 y fotos en R2), que
  se escriben desde `/admin/` con una contraseña. `tools/copia.mjs` los baja al repo cada domingo.
  En local: `.dev.vars` con `PASSWORD=…` y `npx wrangler dev`. Los secretos, en `TRASPASO.md`.

Lo que edita Mary, en `GUIA.md`; si el build falla, `CLAUDE.md`. Falta para la entrega: el enlace
de la tienda (`shop` en `site.json`). El traspaso, en `TRASPASO.md`.
