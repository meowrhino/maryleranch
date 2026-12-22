// Texto → HTML. Sin nada de Node dentro: lo usan el build, la vista previa y el Worker del blog.
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// mini-markdown: **negrita**, *cursiva*, [enlace](url)
export const md = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>')
  .replace(/\[(.+?)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
// un párrafo es un texto, o una lista de líneas (versos)
export const paras = (list) => (list || []).map((p) => `<p>${Array.isArray(p) ? p.map(md).join('<br>') : md(p)}</p>`).join('\n');

// un texto de como mucho `max` caracteres, cortado entre palabras
const cut = (t, max) => (t.length <= max ? t : t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…');
// la frase de Google y al compartir, de un párrafo: sin las marcas del mini-markdown
export const summary = (p) => cut([].concat(p || '').join(' ').replace(/\[(.+?)\]\(https?:[^)\s]+\)/g, '$1').replace(/\*/g, ''), 160);

// ── los posts del blog: el texto, la foto y la fecha. Los pinta igual el build (los de
// ejemplo) que el Worker (los de verdad). `src` pone la base delante de una foto del
// repo; las del Worker ya vienen enteras (/media/…). `del` añade el botón de borrar.

// la hora de Barcelona: created_at viene en UTC, y el Worker no sabe dónde está quien lo lee
const HOUR = new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', day: '2-digit', month: '2-digit',
  year: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
// el alt, el nombre y el principio del texto: con alt="" Google toma la foto por decorativa
const alt = (x) => cut(`mary leranch: ${String(x.text ?? '').replace(/\s+/g, ' ').trim()}`, 125);

function post(x, { src = (f) => f, del = false }) {
  const p = Object.fromEntries(HOUR.formatToParts(new Date(x.created_at)).map((q) => [q.type, q.value]));
  const photo = x.image
    ? `<img src="${/^(https?:|\/)/.test(x.image.src) ? esc(x.image.src) : src(esc(x.image.src))}" width="${x.image.width}" height="${x.image.height}" alt="${esc(alt(x))}" loading="lazy">`
    : '';
  return `<li id="p${x.id}">${String(x.text).split(/\n{2,}/).map((t) => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('')}${photo}`
    + `<a class="d" href="#p${x.id}">${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute}</a>${del ? ` <button class="borrar" data-id="${x.id}">borrar</button>` : ''}</li>`;
}
// lo de dentro de <ol class="posts">
export const posts = (list, options = {}) => (list.length
  ? list.map((x) => post(x, options)).join('\n')
  : '<li class="empty">todavía no hay nada por aquí</li>');
