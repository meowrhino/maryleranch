# maryleranch

Web de Mary LeRanch. Receta de la casa (`meowrhino/JAMstack`): un proyecto por carpeta,
HTML estático generado en `dist/`, publicado por la Action en
<https://meowrhino.github.io/maryleranch/> (sin indexar hasta tener dominio).

```
data/site.json        lo general, el menú y la lista de proyectos, en orden
data/about.json       bio y CV, por idioma
projects/<slug>/      project.json + img/1.webp… (imgToWeb)
schema/               un JSON Schema por tipo: VS Code avisa y el build valida con él (build/validar.mjs)
assets/ascii/         los dibujos braille (alas, ornamento, gato, enredadera, lirio, mariposas), como texto
fonts/braille.woff2   el braille como puntos, igual en todos los sistemas (manus/fuente-braille.py)
build/build.mjs       lee el disco, hace las fotos pequeñas y escribe dist/   npm run dev → http://localhost:8000
build/preview.mjs     la vista previa con Live Server (index.html): pinta ?p=/en/about/ sin build
build/datos.mjs       lee y comprueba los datos; build/paginas.mjs, las páginas. Los dos de arriba usan
                      los mismos: ningún módulo salvo build.mjs (y serve.mjs) toca el disco
_headers              la caché, en Cloudflare
.cache/               lo que hace sharp (fotos de 800 y 1200 px para srcset, og), fuera de git
```

- **Fondos**: home y contacto, estrellas y alas; proyectos, el árbol; about, el gato (los cuatro, del Figma).
  Blog, la enredadera (`vine`); 404, el lirio (`lily`); cada proyecto, las mariposas (`butterflies`).
  Un proyecto puede llevar su propio dibujo: pegar el texto (de [imgToBraille](https://meowrhino.github.io/imgToBraille/),
  [emojicombos](https://emojicombos.com/ascii-art) o hecho a mano) en `projects/<slug>/background.txt`.
  El fondo sale entero y centrado, lo más grande que quepa. Todo el código de dibujos, en `build/dibujos.mjs`.
- **Luces**: `js/main.js` mete cada carácter de cada dibujo en un `<i>` y cada 150 ms apaga unos pocos al azar
  (`.ascii i.off`), que vuelven al rato. Cada uno va por su cuenta; sin JS, el dibujo se ve quieto.
- **Transición**: la de la casa (`css/transicion.css`, `js/transicion.js`, copiados de almarbra) con su dibujo,
  el **apagón** (`js/apagon.js`): al irse, la pantalla se llena de `⣿` que se encienden al azar, del color de adonde
  se va; al llegar, se apagan. Tapada, es una rejilla de puntos cada 8 px, la misma en el canvas y en el CSS
  (`.tapada body::before`, con `--carga` del `<head>`). El loader, un pajarito braille en un hueco de la rejilla.
- **Galería**: tamaños, lado y solapes salen del nombre del proyecto (no cambian entre visitas);
  en el JSON solo va la lista de fotos. Un vídeo en bucle es `N.webm` (+ `N.poster.webp`) y se pone igual.
- **Árbol**: el título de cada proyecto cae en una rama por su orden en `site.json` (`BRANCHES`, en `build/paginas.mjs`).
- **Color**: `color` en cada `project.json`: título, cursor, rastro y navicon.

- **Blog**: como el de lasadcum (JAMstack, patrones §10b). En github.io salen los posts de
  `data/blog-ejemplo.json`; en Cloudflare, `worker/index.mjs` pone los de verdad (D1 y fotos en R2), que
  se escriben desde `/admin/` con una contraseña. `tools/copia.mjs` los baja al repo cada domingo.
  En local: `.dev.vars` con `PASSWORD=…` y `npx wrangler dev`. Los secretos, en `TRASPASO.md`.

Lo que edita Mary, en `GUIA.md`; si el build falla, `CLAUDE.md`. Falta para la entrega: el enlace
de la tienda (`shop` en `site.json`). El traspaso, en `TRASPASO.md`.
