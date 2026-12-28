// Cada texto fijo de las páginas tiene su versión inglesa en i18n-en.js, y no sobra ninguna.
// Sigue las mismas reglas que translate() en i18n.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const PAGES = ['index.html', 'caso.html', 'archivo.html'];
const VOID = new Set(['img', 'br', 'input', 'source', 'meta', 'link', 'hr']);
const norm = (s) => s.replace(/\s+/g, ' ').replace(/=""/g, '').trim();

const window = {};
new Function('window', read('i18n-en.js'))(window);
const EN = window.I18N_EN;

function parse(html) {
  const top = { tag: '#root', attrs: '', kids: [], own: '', start: 0 };
  const stack = [top];
  const re = /<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<(\/?)([a-z][a-z0-9]*)((?:"[^"]*"|[^>"])*)>|[^<]+/g;
  for (const m of html.matchAll(re)) {
    const cur = stack[stack.length - 1];
    if (!m[3]) { if (m[0][0] !== '<') cur.own += m[0]; continue; }
    if (m[2]) {
      assert.equal(m[3], cur.tag, 'etiqueta sin cerrar cerca de: ' + html.slice(m.index - 80, m.index));
      cur.inner = html.slice(cur.start, m.index);
      stack.pop();
    } else {
      const n = { tag: m[3], attrs: m[4], kids: [], own: '', inner: '', start: m.index + m[0].length };
      cur.kids.push(n);
      if (!VOID.has(n.tag)) stack.push(n);
    }
  }
  return top;
}

export function texts(html) {
  const out = [];
  const title = html.match(/<title>(.*?)<\/title>/);
  if (title) out.push(norm(title[1]));
  const desc = html.match(/<meta name="description" content="(.*?)"/);
  if (desc) out.push(norm(desc[1]));
  const walk = (n) => {
    if (/\stranslate="no"|\slang="/.test(n.attrs)) return;
    for (const m of n.attrs.matchAll(/\s(?:placeholder|aria-label|title|alt)="([^"]+)"/g)) out.push(norm(m[1]));
    if (/\p{L}/u.test(n.own)) out.push(norm(n.inner));
    else n.kids.forEach(walk);
  };
  parse(html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'))).kids.forEach(walk);
  return out;
}

const all = new Set(PAGES.flatMap((p) => texts(read(p))));

test('todos los textos tienen traducción', () => {
  assert.deepEqual([...all].filter((s) => !EN[s]), []);
});

test('no quedan traducciones de textos que ya no existen', () => {
  assert.deepEqual(Object.keys(EN).filter((s) => !all.has(s)), []);
});

test('las traducciones conservan los id que usa el código', () => {
  const ids = (s) => [...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]).sort();
  for (const [es, en] of Object.entries(EN)) assert.deepEqual(ids(en), ids(es), es);
});

test('sectores: uno, varios y desconocidos', () => {
  const w = {};
  new Function('window', read('sectores-en.js'))(w);
  assert.equal(w.sectorEn('Servicios y consultoría de TI'), 'IT Services and IT Consulting');
  assert.equal(w.sectorEn('Telecomunicaciones, Tecnología, información y medios de comunicación y Servicios y consultoría de TI'),
    'Telecommunications · Technology, Information and Media · IT Services and IT Consulting');
  assert.equal(w.sectorEn('Sector nuevo'), 'Sector nuevo');
  assert.equal(w.sectorEn(undefined), undefined);
});
