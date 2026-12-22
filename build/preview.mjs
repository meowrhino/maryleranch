// La vista previa: la web sin build, para Live Server (index.html de la raíz).
// La web de verdad no existe hasta que el build la escribe en dist/. Esto pinta en el
// navegador la página que se pide en ?p= (?p=/en/about/), con los mismos datos y las mismas
// plantillas que el build. Si algo está mal, lo dice en vez de la página, como el build.
// Lo que no hace: las fotos pequeñas, las imágenes para compartir y el aviso de una carpeta
// que no está en la lista (el navegador no puede ver qué carpetas hay).
import { cargar } from './datos.mjs';
import { paginas } from './paginas.mjs';
import { esc } from './texto.mjs';

const write = (html) => { document.open(); document.write(html); document.close(); };
const oops = (title, lines) => write(`<!doctype html><html lang="es"><meta charset="utf-8"><title>vista previa: error</title>
<body style="margin:0;padding:clamp(24px,6vw,80px);font:18px/1.5 system-ui,sans-serif;background:#fff;color:#000">
<h1 style="font-weight:400;color:#c00">${esc(title)}</h1>
${lines.map((l) => `<p style="max-width:70ch">${esc(l)}</p>`).join('\n')}
<p>Arréglalo y guarda: esta página se recarga sola.</p>`);

async function text(file) {
  const r = await fetch(file, { cache: 'no-store' });
  return r.ok ? r.text() : undefined;
}
// los primeros 30 bytes, sin bajar el fichero entero (y se corta, por si el servidor no entiende Range)
async function head(file) {
  const r = await fetch(file, { cache: 'no-store', headers: { Range: 'bytes=0-29' } });
  if (!r.ok) return undefined;
  const reader = r.body.getReader(), bytes = [];
  while (bytes.length < 30) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes.push(...value.subarray(0, 30 - bytes.length));
  }
  reader.cancel();
  return Uint8Array.from(bytes);
}

try {
  const data = await cargar({ text, head });
  const asked = (new URLSearchParams(location.search).get('p') || '').replace(/^\/+|\/+$/g, '');
  const page = !data.errors.length && paginas(data, { preview: true }).find((p) => p.path === (asked && `${asked}/`));
  if (data.errors.length) oops('Así no se publicaría', data.errors);
  else if (page) write(page.html());
  else oops('Esta página no existe', [`No hay ninguna página en /${asked}/. Si es un proyecto, mira que esté en "projects" de data/site.json.`]);
} catch (e) {
  oops('La vista previa ha fallado', [e.message]);
}
