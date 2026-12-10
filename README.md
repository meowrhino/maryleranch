# maryleranch

Web de Mary LeRanch. Receta de la casa (`meowrhino/JAMstack`): un proyecto por carpeta,
HTML estático generado en `dist/`, publicado por la Action en
<https://meowrhino.github.io/maryleranch/> (sin indexar hasta tener dominio).

```
data/site.json        lo general, el menú y la lista de proyectos, en orden
data/about.json       bio y CV, por idioma
projects/<slug>/      project.json + img/1.webp… (imgToWeb)
assets/ascii/         los dibujos braille (alas, ornamento, gato), como texto
fonts/braille.woff2   el braille como puntos, igual en todos los sistemas (manus/fuente-braille.py)
build/build.mjs       valida y escribe dist/        npm run dev → http://localhost:8000
build/braille.mjs     foto → texto braille (el fondo de cada proyecto)   npm test
```

- **Fondos**: el de un proyecto es su foto `background` pasada a braille por el build. Para ponerle un dibujo
  propio: pegar el texto (de [imgToBraille](https://meowrhino.github.io/imgToBraille/) o hecho a mano) en
  `projects/<slug>/background.txt`; si está, gana a la foto. Los dibujos generales, en `assets/ascii/`;
  todo el código de dibujos, en `build/dibujos.mjs`.
- **Luces**: cada dibujo se reparte en 3 capas iguales y el CSS las apaga y enciende a destiempo.
  En cada carga `js/main.js` las reparte de otra manera y les cambia el ritmo. Pasa en todos: estrellas, alas, árbol, gato y fondos.
- **Transición**: la de la casa (`css/transicion.css`, `js/transicion.js`, copiados de almarbra), un fundido al fondo;
  el loader, un pajarito braille que aletea (`css/style.css`).
- **Galería**: tamaños, lado y solapes salen del nombre del proyecto (no cambian entre visitas);
  en el JSON solo va la lista de fotos. Un vídeo en bucle es `N.webm` (+ `N.poster.webp`) y se pone igual.
- **Árbol**: el título de cada proyecto cae en una rama por su orden en `site.json` (`BRANCHES` en el build).
- **Color**: `color` en cada `project.json`: título, cursor, rastro y navicon.

- **Blog**: como el de lasadcum (JAMstack, patrones §10b). En github.io salen los posts de
  `data/blog-ejemplo.json`; en Cloudflare, `worker/index.mjs` pone los de verdad (D1 y fotos en R2), que
  se escriben desde `/admin/` con una contraseña. `tools/copia.mjs` los baja al repo cada domingo.
  En local: `.dev.vars` con `PASSWORD=…` y `npx wrangler dev`. Los secretos, en `TRASPASO.md`.

Falta para la entrega: `GUIA.md`, JSON Schema, vista previa con Live Server
y el enlace de la tienda (`shop` en `site.json`). El traspaso, en `TRASPASO.md`.
