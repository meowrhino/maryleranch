# Cómo actualizar tu web

Hola, Mary. Esta guía es para que puedas cambiar tu web tú misma: añadir un
proyecto, cambiar fotos o textos, escribir en el blog… Casi todo se hace desde
**Visual Studio Code** (VS Code), un programa gratuito: abres el archivo, lo
cambias, y con dos clics sale en la web. El blog es aún más fácil: se escribe
desde la propia web (punto 5).

> **La regla de oro**: solo tocas **tus carpetas**: `projects/` (tus
> proyectos) y `data/` (lo general de la web). Lo demás es el código: mejor
> no tocarlo.

Cuando guardas un cambio, la web se actualiza sola en **2 o 3 minutos**. Si te
equivocas en algo, la web **no se rompe**: se queda como estaba hasta que lo
arregles (abajo, en *Si algo va mal*).

---

## 0. Antes de empezar (solo la primera vez)

1. Hazte una cuenta en [github.com](https://github.com) y pásanos tu nombre de
   usuario.
2. Te pasamos **una copia de la web a tu cuenta**: desde ese momento es tuya y
   vive en `https://github.com/<tu-usuario>/maryleranch`.
3. Instala **Visual Studio Code**: https://code.visualstudio.com
4. Ábrelo y trae la web a tu ordenador: a la izquierda, el icono de las ramas
   (**Source Control**) → **Clone Repository** → **Clone from GitHub** → entra
   con tu cuenta → elige `maryleranch` → elige una carpeta de tu ordenador
   (no dentro de Google Drive ni de iCloud) → **Open**. Si te pide instalar
   Git, acepta.
5. Dile a Git quién eres (si no, el primer **Commit** se para): en VS Code,
   *Terminal* → *New Terminal*, y estas dos líneas, con tu nombre y el correo de
   tu cuenta de GitHub:
   `git config --global user.name "Tu Nombre"` y
   `git config --global user.email "tu@correo.com"`.
6. Instala **Live Server**, para ver los cambios antes de subirlos: a la
   izquierda, el icono de los cuadraditos (**Extensions**) → busca
   `Live Server` (el de Ritwick Dey) → **Install**. Abajo a la derecha sale
   un botón **Go Live**.

A partir de aquí, la web es esa carpeta: cada vez que abras VS Code, se abre
ahí.

Para preparar las fotos, **imgToWeb**: https://meowrhino.github.io/imgToWeb/
(las convierte al formato de la web, `.webp`, del tamaño justo, y las numera).
**Ábrelo en Chrome o Firefox**, no en Safari: Safari no sabe hacer `.webp` y
imgToWeb se salta las fotos.

---

## 1. Cómo está organizado

```
projects/                     ← todos los proyectos, uno por carpeta
  cascaras/
    project.json              ← los textos del proyecto
    img/                      ← sus fotos: 1.webp, 2.webp, 3.webp…
    background.txt            ← (si quieres) su dibujo de fondo
  crisalida/
    project.json
    img/
  …
data/
  site.json                   ← qué proyectos salen y en qué orden, tu email, Instagram, el menú…
  about.json                  ← la bio y el CV
```

El **nombre de la carpeta** de un proyecto es su dirección en la web:
`projects/cascaras/` → `tuweb.com/cascaras/`. Va en minúsculas, sin tildes ni
espacios (con guiones: `nuevo-proyecto`).

---

## 2. Cómo se hace un cambio con VS Code

1. **Antes de nada, baja la última versión**: en la barra de abajo del todo,
   pulsa las flechas ⟳ (**Sync**). Así tienes lo que hay publicado.
2. En la columna de la izquierda, abre el archivo (por ejemplo
   `projects/cascaras/project.json`) y cambia lo que quieras. Guarda con
   **Cmd+S**. Si algo sale **subrayado en rojo**, hay una coma o unas
   comillas mal: arréglalo antes de seguir (punto 7).
3. **Míralo antes de subirlo**: pulsa **Go Live**, abajo a la derecha. Se abre
   la web en tu navegador con tus cambios, y se recarga sola cada vez que
   guardas. Si algo está mal, te dice qué es en vez de enseñarte la página.
   Esto solo lo ves tú.
4. A la izquierda, el icono de las ramas (**Source Control**): escribe en una
   línea qué has cambiado ("texto de cáscaras") y pulsa **Commit**.
5. Pulsa **Sync Changes** (el mismo botón azul).

Ya está: en 2-3 minutos sale en la web.

**Para añadir fotos**: arrastra los archivos a su carpeta `img/` (por ejemplo
`projects/cascaras/img/`) en la columna de la izquierda de VS Code, y luego
los pasos 3, 4 y 5.

---

## 3. Lo que más vas a hacer

### Cambiar un texto de un proyecto

En su `project.json`. Los nombres de los campos van en inglés (`title`, el
título; `text`, el texto…: la tabla del punto 6 los explica todos), y lo que
escribes, en los tres idiomas: `es`, `en`, `ca`. Si uno se queda vacío, sale el
español.

El texto es una **lista de párrafos**, cada uno entre comillas y separados por
comas:

```json
"text": {
  "es": ["Primer párrafo.", "Segundo párrafo."],
  "en": ["First paragraph.", "Second paragraph."],
  "ca": ["Primer paràgraf.", "Segon paràgraf."]
}
```

Un **poema** va igual, pero cada estrofa es una lista de versos:
`["verso uno", "verso dos"]` (como en `writing` de Crisálida). Dentro de un
texto puedes poner `**negrita**`, `*cursiva*` y `[un enlace](https://…)`.

### Cambiar el orden de las fotos, o quitar una

En `photos`, el orden es el de la galería: **la primera sale justo
después del texto, antes de la ficha**. Para cambiar el orden, mueve los números; para quitar una, bórrala de
la lista (la foto puede quedarse en `img/`, no pasa nada):

```json
"photos": ["1", "2", "4", "3", "5"]
```

Las fotos salen una debajo de otra: las apaisadas, de lado a lado; las
verticales, centradas y enteras. Del tamaño se encarga la web.

### Añadir fotos a un proyecto

1. Pásalas por imgToWeb. **Ojo**: imgToWeb las numera desde el 1. Si el
   proyecto ya tiene 6 fotos, cámbiales el nombre a 7, 8… antes de subirlas,
   o pasa por imgToWeb **todas** las fotos del proyecto otra vez (en el orden
   que quieras) y súbelas todas, sustituyendo las de antes.
2. Súbelas a su carpeta `img/`.
3. Añade sus números a `photos` en el `project.json`.

Las versiones pequeñas (para el móvil) y la imagen que sale al compartir el
enlace **se hacen solas**: no tienes que hacer nada.

### Un vídeo en un proyecto

Un vídeo va como una foto más, por su número. Se prepara con **videoToWeb**:
https://meowrhino.github.io/videoToWeb/ (en Chrome o Firefox), con la opción
**fotograma** activada: salen dos archivos, el vídeo (`5.webm`) y su fotograma
(`5.poster.webp`), que es lo que se ve mientras llega. Los dos van a `img/`, y
en `photos` se pone `"5"` como con una foto. En la web se ve en bucle y sin
sonido. Cuanto más corto, mejor: un trozo de unos segundos. Si lo pones de
portada (`cover`), el fotograma es obligatorio.

### Cambiar el orden de los proyectos

En `data/site.json`, en `projects`: los nombres de las carpetas, en el orden en
que salen en el árbol (el primero, en la rama de arriba).

```json
"projects": ["cascaras", "crisalida", "the-fantasy", "when-in-summer", "bloody-mary"]
```

- Para **cambiar el orden**, mueve los nombres.
- Para **quitar** uno de la web, bórralo de la lista (la carpeta se puede
  quedar).

### El dibujo de fondo de un proyecto

Cada proyecto lleva el suyo, en el archivo `background.txt` de su carpeta. Para
cambiarlo, borra lo que hay y pega dentro otro dibujo de texto: de [imgToBraille](https://meowrhino.github.io/imgToBraille/)
(convierte una imagen en braille), de
[emojicombos](https://emojicombos.com/ascii-art) o hecho a mano. Sale entero,
centrado y lo más grande que quepa. Si un proyecto no tiene ese archivo, salen
las mariposas.

### Cambiar el about, tu email, tu Instagram o la tienda

- La bio y el CV, en `data/about.json`. La bio (`text`) es como el texto de un
  proyecto. El CV (`cv`) va por secciones, cada una con su título y sus
  líneas: `{ "date": "2024", "text": { "es": "…", "en": "…", "ca": "…" } }`.
- El email y el Instagram, en `data/site.json`: `"email"` e `"instagram"` (solo
  tu usuario, sin la @: `"instagram": "maryleranch"`). Vacíos, no salen.
- La tienda: en `data/site.json`, `"shop"` con la dirección entera
  (`"https://…"`). Vacío (`""`), no sale en el menú.
- Si un JSON se te descoloca, **Format Document** en VS Code (clic derecho
  dentro del archivo) lo deja ordenado.

### Que la web se abra en negro

En `data/site.json`, `"theme": "dark"` (en negro) o `"theme": "light"` (en
blanco). Quien la visita lo puede cambiar con la luna (o el sol), arriba, y se le
queda lo que eligió.

---

## 4. Añadir un proyecto nuevo

1. **Las fotos**: pásalas por imgToWeb en el orden en que quieras que salgan
   (puedes arrastrarlas para ordenarlas) y descarga el zip.
2. **La carpeta**: en VS Code, **copia la carpeta de otro proyecto** (por
   ejemplo `projects/bloody-mary/`: clic derecho → Copy, y Paste sobre
   `projects/`) y cámbiale el nombre a `nuevo-proyecto`.
3. **Las fotos**: borra las de su `img/` y arrastra ahí las del zip. Cambia
   también su `background.txt` (el dibujo de fondo), o bórralo.
4. **Los textos**: abre su `project.json` y cámbialo (abajo, uno mínimo).
5. **Que salga**: en `data/site.json`, añade `"nuevo-proyecto"` a `projects`,
   donde quieras que salga.
6. Míralo con **Go Live** y, si está bien, **Commit** y **Sync Changes** (punto 2).

Un `project.json` mínimo:

```json
{
  "$schema": "../../schema/project.json",
  "title": "NUEVO PROYECTO",
  "color": "#0000ff",
  "text": {
    "es": ["Texto."],
    "en": ["Text."],
    "ca": ["Text."]
  },
  "details": {
    "es": ["Performance, 2026", "Sala X, Barcelona"],
    "en": ["Performance, 2026", "Sala X, Barcelona"],
    "ca": ["Performance, 2026", "Sala X, Barcelona"]
  },
  "credits": [
    { "role": { "es": "Fotografía", "en": "Photography", "ca": "Fotografia" }, "name": "Nombre Apellido", "url": "https://www.instagram.com/usuario/" }
  ],
  "cover": "1",
  "photos": ["1", "2", "3", "4"]
}
```

---

## 5. El blog

El blog **no se toca en VS Code**: se escribe desde la web.

1. Ve a `tuweb.com/admin/` y entra con tu contraseña.
2. Escribe el texto (una línea en blanco separa los párrafos) y, si quieres,
   elige una foto: se prepara sola, no hace falta imgToWeb.
3. **publicar**. Sale al momento en `tuweb.com/blog/`.

Para quitar un post, **borrar** al lado de su fecha. Cada domingo la web guarda
una copia de los posts en tu repositorio (`data/blog.json`), por si acaso: por eso
los lunes VS Code puede decir que hay algo nuevo, y **Sync** lo baja. Si te llega
un correo de que la copia ha fallado, la web sigue igual: en GitHub, *Actions* →
«copia del blog» → *Run workflow* la vuelve a lanzar. Si falla otra vez, escríbenos.

---

## 6. Qué va en cada campo de un proyecto

| campo | qué es | ejemplo |
|---|---|---|
| `title` | el título, igual en los tres idiomas | `"01 CÁSCARAS"` |
| `color` | su color, con la almohadilla: el del título, el cursor y el rastro | `"#0000ff"` |
| `text` | el texto de arriba, lista de párrafos por idioma | `{ "es": ["Uno.", "Dos."] }` |
| `subtitle` | *(opcional)* la línea gris encima de la ficha | `{ "es": "Crisálida, 2026" }` |
| `details` | la ficha, una línea por dato, por idioma | `{ "es": ["Performance, 2025"] }` |
| `credits` | quién hizo qué: una persona por línea | ver arriba |
| `cover` | la foto que sale al compartir el enlace | `"1"` |
| `photos` | la galería, en orden | `["1", "2", "3"]` |
| `writing` | *(opcional)* un texto o poema al final | como `text` |
| `description` | *(opcional)* la frase que sale en Google y al compartir; si no está, el principio del texto | `{ "es": "…" }` |

En `credits`, el rol (`role`) va por idioma; si es igual en los tres, basta con
escribirlo una vez: `"role": "Styling"`. El enlace (`url`) es opcional.

Las líneas que empiezan por `"_` son notas (por ejemplo `"_pendiente"`): no
salen en la web.

**VS Code te ayuda**: al pasar el ratón por un campo te dice qué es, al empezar
a escribir uno nuevo te propone los que hay, y uno mal escrito (`"titel"`) o del
tipo que no es sale **subrayado en rojo**. Lo sabe por la primera línea de cada
`.json` (`"$schema": …`): no la borres.

---

## 7. Si algo va mal

**Casi siempre es una coma o unas comillas.** En un `.json`:

- cada texto va entre comillas dobles: `"así"`;
- entre dos cosas de una lista va una coma: `["1", "2", "3"]`;
- **después de la última, no**: `["1", "2", "3",]` ✗.

**Cómo saber si ha ido bien**: en github.com, en tu web
(`github.com/<tu-usuario>/maryleranch`), al lado del último cambio (encima de
la lista de archivos) sale un círculo:

- 🟢 verde: publicado.
- 🟡 amarillo: publicándose (2-3 minutos).
- 🔴 rojo: no se ha publicado, y **la web sigue como estaba**. Pulsa en él →
  **Details**, y verás una línea con ✗ que dice qué pasa y dónde. También te
  llega por correo, y en la vista previa (**Go Live**) sale lo mismo. Por ejemplo:

  ```
  ✗ projects/cascaras/project.json no es un JSON válido (línea 12, columna 5). …
  ✗ projects/cascaras/project.json: "titel" no es un campo de aquí (¿mal escrito?). Los que hay: …
  ✗ projects/cascaras/project.json: no existe la foto projects/cascaras/img/9.webp
  ✗ projects/cascaras/img/3.webp no es un webp de verdad: pásala por imgToWeb y vuelve a subirla
  ✗ projects/nuevo-proyecto/project.json: no encuentro ninguna de sus fotos en projects/nuevo-proyecto/img/ (1.webp, 2.webp…, de imgToWeb)
  ✗ falta el archivo projects/cascara/project.json
  ```

  Arréglalo en VS Code (el número de línea te dice dónde mirar), y otra vez
  **Commit** y **Sync Changes**.

Si no ves qué es, escríbenos con el mensaje en rojo y lo miramos.
