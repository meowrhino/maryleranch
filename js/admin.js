// /admin/: publicar y borrar en el blog (el Worker, worker/index.mjs).
// La foto se pasa en el navegador a webp ≤ 2000 px, q85, con el conversor de imgToWeb, que
// se carga de su web: aquí no hay copia, y lo que cambie en meowrhino/imgToWeb
// (js/converter.js) llega solo. Hace webp también en Safari y el iPhone (su códec en wasm);
// si ni eso carga, sale jpg.
const form = document.querySelector('form[action="/api/posts"]');
const IMGTOWEB = 'https://meowrhino.github.io/imgToWeb/js/converter.js';
const state = form?.querySelector('.state');

async function comprimir(file) {
  const { convertToWebp } = await import(IMGTOWEB).catch(() => {
    throw new Error('no se ha podido cargar el conversor (imgToWeb); vuelve a cargar la página');
  });
  const { blob, dimensions } = await convertToWebp(file, { quality: 0.85, maxDimension: 2000, jpegFallback: true });
  return { b: blob, w: dimensions.width, h: dimensions.height };
}

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  state.textContent = 'publicando…';
  try {
    const data = new FormData();
    data.set('text', form.text.value);
    const file = form.image.files[0];
    if (file) {
      const { b, w, h } = await comprimir(file);
      data.set('image', b, 'foto');
      data.set('width', w);
      data.set('height', h);
    }
    const r = await fetch(form.action, { method: 'POST', body: data });
    if (!r.ok) throw new Error(await r.text());
    location.reload();
  } catch (err) {
    state.textContent = `no se ha publicado: ${err.message}`;
    button.disabled = false;
  }
});

document.querySelectorAll('.borrar').forEach((b) => b.addEventListener('click', async () => {
  if (!confirm('¿Borrar este post?')) return;
  const r = await fetch(`/api/posts/${b.dataset.id}`, { method: 'DELETE' });
  if (r.ok) b.closest('li').remove();
  else alert(`no se ha podido borrar: ${await r.text()}`);
}));
