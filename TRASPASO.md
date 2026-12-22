# Traspaso: la web y el blog a la cuenta de Mary

Se le pasa una copia del repositorio a su cuenta de GitHub, y la publica **Workers Builds en su
Cloudflare**: la web (`dist/`) y el Worker del blog (`worker/index.mjs`), con sus posts en D1 y
sus fotos en R2, todo en su cuenta. El de meowrhino se queda de archivo en
`meowrhino.github.io/maryleranch/` (sin indexar, con los posts de ejemplo). Desde el traspaso son
dos repositorios separados: los cambios, en el suyo.

Tiempo: unos 30 minutos, más lo que tarden los DNS. Hecho como el de lasadcum (JAMstack,
patrones §10b y receta, fase 3).

## Los secretos del blog (se configuran con ella delante)

- **`PASSWORD`**: la contraseña de `/admin/`. La elige y la escribe ella, en Cloudflare (paso 3).
  **No va en el repo** ni en ningún chat. Es el único secreto que lee el Worker: firma también
  la sesión, así que si se cambia hay que volver a entrar.
- **El token**: el Worker no usa ninguno. El que hace falta es el de **Workers Builds** (el
  permiso de Cloudflare para leer su repo y publicar): se crea solo al conectar el repo en el
  paso 2, en su cuenta. Si al hacerlo pide elegir o crear un *API token*, se deja el que
  propone. *(manu: si te referías a otro token, apúntalo aquí.)*
- En local, para probar: `.dev.vars` con `PASSWORD=…` (no se sube: está en `.gitignore`) y
  `npx wrangler dev`.

## Antes

- [ ] `main` al día y sin cambios a medias (`git status` limpio), y `npm run build` sin ✗.
- [ ] Trae el ordenador con **VS Code y git** (Mac: `xcode-select --install`; `git --version` lo comprueba).
- [ ] Tiene cuenta de GitHub. Su usuario: `<su-usuario>`.
- [ ] Su cuenta de Cloudflare, con su dominio dentro (el DNS) si ya lo tiene.
- [ ] **R2 activado** en su Cloudflare (*R2 Object Storage* → *Purchase R2 Plan*, el gratis). Pide
      una tarjeta aunque no cobre: que la ponga ella. Sin R2, el primer deploy falla.
- [ ] La contraseña del blog, elegida.

## 1. Su copia, sin historial

- [ ] En su cuenta, **New repository** → `maryleranch`, vacío (sin README ni licencia). Puede ser
      **privado**: lo publica Cloudflare, no Pages.
- [ ] Desde esta carpeta:
      ```bash
      rm -rf /tmp/maryleranch && mkdir /tmp/maryleranch && git archive HEAD | tar -x -C /tmp/maryleranch
      cd /tmp/maryleranch && rm -rf CLAUDE.md TRASPASO.md manus .claude
      git init -b main && git add -A && git commit -m "La web de Mary LeRanch"
      git push https://github.com/<su-usuario>/maryleranch.git main
      ```
      (si pide permiso, que nos añada antes como colaboradores, paso 5). Nada de `push --mirror`.
- [ ] En su copia, `.github/workflows/deploy.yml` no publica: revisa el build y, si falla, abre un
      issue que le llega por correo. Probarlo una vez: una coma quitada adrede → llega el correo
      → se arregla → se cierra solo.

## 2. Workers Builds, en su Cloudflare

- [ ] **Antes del primer deploy, el bucket de R2**: *R2 Object Storage* → *Create bucket* →
      `maryleranch-blog`. Wrangler no lo crea; D1 sí, solo, con el primer deploy.
- [ ] *Workers & Pages* → *Create* → *Import a repository* → su `maryleranch`. Lo que sale por
      defecto vale; **Project name: `maryleranch`** (el `name` de `wrangler.jsonc`: si pone otro,
      falla). Aquí se crea el token de build (arriba).
- [ ] Sale en `maryleranch.<su-subdominio>.workers.dev`, con `noindex` (todavía sin `url`).

## 3. La contraseña del blog

- [ ] *Workers* → **maryleranch** → *Settings* → *Variables and Secrets* → *Add* → tipo
      **Secret**, nombre `PASSWORD`, valor: la suya. **No en *Build → Variables and secrets***
      (eso solo lo ve el build) **ni como *Text*** (el siguiente deploy lo borra). Si falta,
      `/api/login` lo dice.
- [ ] En `…workers.dev/admin/`: entra con la contraseña y **salir** cierra la sesión.

## 4. El dominio

- [ ] *Workers* → **maryleranch** → *Settings* → *Domains & Routes* → *Add* → *Custom domain*: el
      suyo, y otro con `www.`.
- [ ] Después, `workers.dev` → *Disable* (y *Preview URLs*), para que salga en una sola dirección.
- [ ] En su copia, `data/site.json` → `"url": "https://<su-dominio>"`, commit y push (lo hace
      ella: es su primer cambio). Desde aquí se indexa, y la copia del domingo sabe de dónde leer.

## 5. Que nos deje entrar

- [ ] GitHub, su repo: *Settings* → *Collaborators* → `meowrhino`, con **Write**.
- [ ] Cloudflare: *Manage account* → *Members* → nuestro correo, para ver builds y logs.

## 6. Comprobar

- [ ] La portada, `/proyectos/`, un proyecto, `/about/`, `/contact/` y lo mismo en `/en/` y `/ca/`.
- [ ] `view-source:`: `canonical` con su dominio y **sin** `noindex`; `/robots.txt` y `/sitemap.xml`.
- [ ] Compartir un proyecto por WhatsApp: sale su foto.
- [ ] **El blog, desde su móvil**: `/admin/`, la contraseña, un post de prueba con una foto de la
      cámara → sale en `/blog/`, y en `…/media/…` acaba en **`.webp`**. Luego **borrar**, y ya no sale.
- [ ] **La copia del domingo** (`.github/workflows/copia.yml`): en su copia, descomentar el
      `schedule` (dos líneas) y, en *Actions* → «copia del blog» → *Run workflow*, lanzarla una
      vez: sale un commit «copia del blog: …» con `data/blog.json` y `assets/img/blog/`. En la
      nuestra se queda a mano.

## 7. En su ordenador

Con ella delante, siguiendo `GUIA.md`:

- [ ] Clona **su** repo, en una carpeta **fuera de iCloud, Drive o Dropbox**.
- [ ] Instala **Live Server** y abre la vista previa (*Go Live*).
- [ ] Su nombre para git: `git config --global user.name "…"` y `git config --global user.email "…"`.
- [ ] El cambio del `url` (paso 4), Commit → Sync, y en GitHub la bolita verde de Cloudflare.

## 8. Al acabar

- [ ] Search Console con su cuenta de Google: su dominio como **propiedad de dominio** y enviar
      `sitemap.xml`.
- [ ] Fila de maryleranch en `JAMstack/inventario.md` con las dos direcciones.
- [ ] Nuestra copia sigue en github.io con `noindex` y los posts de ejemplo.
