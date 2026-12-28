// Idioma de la web: español (por defecto) o inglés. Se elige con el botón de arriba o con ?lang=en
// en la dirección, y se recuerda en este navegador.
//
// - Texto fijo del HTML: se escribe en español en la página y su traducción va en i18n-en.js,
//   con el texto español como clave. scripts/i18n.test.mjs falla si falta alguna.
// - Texto que crea el JavaScript: t('español', 'English').
(function () {
  const KEY = 'idioma';
  const params = new URLSearchParams(location.search);
  const valid = (l) => (l === 'es' || l === 'en' ? l : null);
  let saved = null;
  try { saved = valid(localStorage.getItem(KEY)); } catch (e) { /* sin almacenamiento */ }
  const asked = valid(params.get('lang'));
  if (asked) { try { localStorage.setItem(KEY, asked); } catch (e) { /* sin almacenamiento */ } }
  // linkedin.html está en inglés: sus enlaces a los casos y al archivo también se abren en inglés.
  const lang = asked || saved || (params.get('from') === 'linkedin' ? 'en' : 'es');
  const en = lang === 'en';

  window.t = (es, english) => (en ? english : es);
  window.LOCALE = en ? 'en-GB' : 'es-ES';
  document.documentElement.lang = lang;

  if (en) {
    // La página no se ve hasta que está traducida, para que no aparezca un momento en español.
    document.write('<style id="i18n-wait">body { visibility: hidden; }</style><script src="i18n-en.js"><\/script><script src="sectores-en.js"><\/script>');
  }

  const norm = (s) => s.replace(/\s+/g, ' ').replace(/=""/g, '').trim();
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];

  // Cada unidad es el elemento más externo que tiene texto propio; se traduce con sus etiquetas.
  function translate(node, dict) {
    if (node.matches('script, style, [translate="no"], [lang]')) return;
    ATTRS.forEach((a) => {
      const v = node.getAttribute(a);
      if (v && dict[norm(v)]) node.setAttribute(a, dict[norm(v)]);
    });
    if (Array.from(node.childNodes).some((c) => c.nodeType === 3 && /\p{L}/u.test(c.data))) {
      const hit = dict[norm(node.innerHTML)];
      if (hit) node.innerHTML = hit;
    } else Array.from(node.children).forEach((c) => translate(c, dict));
  }

  // La llama cada página al final del HTML, antes de su propio código.
  window.translatePage = function () {
    const dict = window.I18N_EN;
    if (en && dict) {
      document.title = dict[norm(document.title)] || document.title;
      const desc = document.querySelector('meta[name="description"]');
      if (desc) desc.content = dict[norm(desc.content)] || desc.content;
      Array.from(document.body.children).forEach((c) => translate(c, dict));
    }
    const wait = document.getElementById('i18n-wait');
    if (wait) wait.remove();
    document.querySelectorAll('.lang-btn').forEach((b) => {
      b.textContent = en ? 'Español' : 'English';
      b.dataset.short = en ? 'ES' : 'EN';
      b.lang = en ? 'es' : 'en';
      b.hidden = false;
      b.addEventListener('click', () => {
        const next = en ? 'es' : 'en';
        const url = new URL(location.href);
        url.searchParams.delete('lang');
        try {
          localStorage.setItem(KEY, next);
          // Si se cambia desde la bienvenida, vuelve a abrirse en el otro idioma.
          if (b.closest('#intro')) localStorage.removeItem('intro-vista-v1');
        } catch (e) { url.searchParams.set('lang', next); }
        if (url.href === location.href) location.reload(); else location.replace(url.href);
      });
    });
  };
})();
