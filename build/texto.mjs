// Texto → HTML. Sin nada de Node dentro: lo usa también el Worker del blog.
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// mini-markdown: **negrita**, *cursiva*, [enlace](url)
export const md = (s) => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\*(.+?)\*/g, '<em>$1</em>')
  .replace(/\[(.+?)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
// un párrafo es un texto, o una lista de líneas (versos)
export const paras = (list) => (list || []).map((p) => `<p>${Array.isArray(p) ? p.map(md).join('<br>') : md(p)}</p>`).join('\n');
