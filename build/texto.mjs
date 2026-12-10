// Texto → HTML. Sin nada de Node dentro: lo usa también el Worker del blog.
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// mini-markdown: **negrita**, *cursiva*, [enlace](url)
export const md = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>')
  .replace(/\[(.+?)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
// un párrafo es un texto, o una lista de líneas (versos)
export const paras = (list) => (list || []).map((p) => `<p>${Array.isArray(p) ? p.map(md).join('<br>') : md(p)}</p>`).join('\n');

// Un post del blog: el texto, la foto y la fecha. Lo pinta igual el build (los de
// ejemplo) que el Worker (los de verdad). `src` pone la base delante de una foto del
// repo; las del Worker ya vienen enteras (/media/…).
// la hora de Barcelona: created_at viene en UTC, y el Worker no sabe dónde está quien lo lee
const HOUR = new Intl.DateTimeFormat('es', { timeZone: 'Europe/Madrid', day: '2-digit', month: '2-digit',
  year: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
// el alt, el nombre y el principio del texto: con alt="" Google toma la foto por decorativa
const alt = (x) => {
  const t = `mary leranch: ${String(x.text ?? '').replace(/\s+/g, ' ').trim()}`;
  return t.length <= 125 ? t : t.slice(0, 124).replace(/\s+\S*$/, '') + '…';
};
export function post(x, { src = (f) => f, del = false } = {}) {
  const p = Object.fromEntries(HOUR.formatToParts(new Date(x.created_at)).map((q) => [q.type, q.value]));
  const photo = x.image
    ? `<img src="${/^(https?:|\/)/.test(x.image.src) ? esc(x.image.src) : src(esc(x.image.src))}" width="${x.image.width}" height="${x.image.height}" alt="${esc(alt(x))}" loading="lazy">`
    : '';
  return `<li id="p${x.id}">${String(x.text).split(/\n{2,}/).map((t) => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('')}${photo}`
    + `<a class="d" href="#p${x.id}">${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute}</a>${del ? ` <button class="borrar" data-id="${x.id}">borrar</button>` : ''}</li>`;
}
