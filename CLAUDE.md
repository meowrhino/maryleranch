# maryleranch, para Claude

La web de Mary LeRanch, hecha por meowrhino con la receta del estudio
([meowrhino/JAMstack](https://github.com/meowrhino/JAMstack)). Se habla en
castellano. Cómo está hecha: [README.md](README.md); lo que edita Mary:
[GUIA.md](GUIA.md). Este archivo es nuestro: no va en la copia de Mary
(TRASPASO.md, paso 1).

## Si el build falla (la web no se ha publicado)

Cuando falla, la web se queda como estaba. Para arreglarlo:

1. **El error**, en uno de estos sitios:
   - En nuestra copia (`meowrhino/maryleranch`), la Action abre un issue con la
     etiqueta `build` y el mensaje dentro: `gh issue list --label build` y
     `gh issue view <n>`. El registro entero: `gh run list -L 3` y
     `gh run view <id> --log-failed`.
   - En la copia de Mary, igual: publica Cloudflare, pero la Action revisa el
     build y abre el mismo issue.
2. **Reprodúcelo aquí**: `npm ci && node build/build.mjs`. Es el mismo build que
   en la nube y dice lo mismo: cada línea con ✗ trae el fichero y qué pasa.
3. **Arréglalo donde dice**, casi siempre en `data/*.json` o en
   `projects/<slug>/project.json`:
   - "no es un JSON válido (línea 12…)": una coma de más o de menos, o unas
     comillas sin cerrar, cerca de esa línea.
   - "no es un campo de aquí", "falta…", "tiene que ser…", "no tiene la forma
     que toca": lo dice el esquema (`schema/<tipo>.json`); el mensaje lleva
     cómo va el campo.
   - "no existe la foto projects/…/img/9.webp": una foto de `photos` o `cover`
     que no está en `img/`. Pregunta si falta subirla; si no, quítala de
     `photos` (y de `cover`) y dilo.
   - "no encuentro ninguna de sus fotos": un proyecto nuevo sin su `img/`, o con
     las fotos sin pasar por imgToWeb.
   - "no es un webp de verdad" o "está dañada": la foto se subió mal. Hay que
     volver a pasarla por imgToWeb; no la quites sin decirlo.
   - "es un vídeo y falta su fotograma": el `N.poster.webp` de la portada, que
     da videoToWeb.
   - "falta el archivo projects/…/project.json": el nombre de
     `data/site.json` → `projects` y el de la carpeta de `projects/` no son
     iguales.
   - "se llama igual que una página de la web": hay que cambiarle el nombre a
     la carpeta (y en `data/site.json`).
4. **Comprueba**: `node build/build.mjs` sin ✗ (los ⚠ no paran nada).

No cambies el build, las plantillas ni el esquema para que pase: si el dato
está bien y el build se queja, es un fallo del build, y hay que decírselo a
manu. No borres fotos ni proyectos.

## Si la copia del domingo falla

`.github/workflows/copia.yml` baja cada domingo los posts del blog al repo
(`tools/copia.mjs`). Si falla, abre un issue con la etiqueta `copia`; la web
sigue igual, solo falta la copia. Reprodúcelo con
`node tools/copia.mjs https://<la-web>`: casi siempre es que la web no
responde (`/api/posts: 500`) o que no hay `url` en `data/site.json`. Si dice que la web
no ha dado ningún post y la copia tiene algunos, mira si Mary los ha borrado
todos: si es así, deja `data/blog.json` en `[]`.

Commit y push solo cuando te lo pidan: mensaje en castellano diciendo qué se
arregla. Al publicarse, la Action cierra el issue sola.
