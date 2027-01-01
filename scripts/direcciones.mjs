// Busca la razón social y el domicilio de las empresas nuevas de data/denunciadas.json y los guarda en data/empresas.json.
// Fuente: el «Aviso legal» de la web de la propia empresa, que la ley (LSSI, art. 10) obliga a publicar con esos datos.
// La web se busca entre los enlaces de la oferta archivada y los dominios con el nombre de la empresa (empresa.com, empresa.es).
// Solo se guarda si la razón social del aviso coincide con el nombre en LinkedIn y el código postal es español; si no, la
// página pide el dato a la persona. Lo ejecuta .github/workflows/direcciones.yml. Prueba sin guardar: node scripts/direcciones.mjs 5
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const read = (f) => readFileSync(new URL(f, ROOT), 'utf8');
const win = {};
new Function('window', read('itss.js'))(win);

const UA = 'salarios-es (+https://github.com/developingprogress/salarios-es)';
const RETRY_DAYS = 30;
const PARALLEL = 10;
const MAX_BYTES = 2_000_000;
const PATHS = ['/aviso-legal', '/es/aviso-legal', '/aviso-legal/', '/es/aviso-legal/'];
const ANON = /confidencial|primer orden/i;
// Webs que salen en las ofertas pero no son de la empresa.
const NOT_OWN = /(^|\.)(linkedin|lnkd|google|goo|bit|youtube|facebook|instagram|twitter|x|tiktok|github|glassdoor|indeed|infojobs|wikipedia|greenhouse|lever|ashbyhq|workable|smartrecruiters|myworkdayjobs|teamtailor|personio|bamboohr|recruitee|europa|boe|gob)\.[a-z.]+$/;

const plain = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const GENERIC = new Set(['grupo', 'group', 'the', 'spain', 'espana', 'iberia', 'and', 'for', 'centro', 'instituto', 'banco', 'seguros', 'solutions',
  'technologies', 'technology', 'consulting', 'services', 'global', 'digital', 'sociedad', 'empresa', 'talent', 'soluciones', 'servicios', 'iberica', 'europe', 'international', 'holding']);
const words = (name) => plain(name).split(/[^a-z0-9]+/).filter((w) => w.length > 2 && !GENERIC.has(w));

/** HTML -> texto en una línea. */
export function toText(html) {
  return String(html).replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => (n < 0x110000 ? String.fromCodePoint(n) : ' '))
    .replace(/&#x([0-9a-f]{1,5});/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([aeiou])(acute|grave);/gi, (_, c, k) => (c + (k.toLowerCase() === 'acute' ? '\u0301' : '\u0300')).normalize('NFC'))
    .replace(/&ntilde;/g, 'ñ').replace(/&Ntilde;/g, 'Ñ').replace(/&ccedil;/g, 'ç').replace(/&uuml;/g, 'ü').replace(/&ordm;/g, 'º').replace(/&ordf;/g, 'ª')
    .replace(/&amp;/g, '&').replace(/&[lr]aquo;|&[lr]dquo;|&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&[a-z]+;/gi, ' ')
    .replace(/\s+/g, ' ').trim();
}

const street_ = (types) => new RegExp('^(?:' + types + ')[\\s.][^|]*$', 'i');
const STREETS = [
  street_('calle|carrer|c\\/|c\\.\\/|avda\\.?|av\\.|avenida|avinguda|paseo|passeig|pg\\.|p\\.º|pº|plaza|plaça|pza\\.?|pl\\.|ronda|gran v[ií]a|v[ií]a|carretera|ctra\\.?|camino|cam[ií]|traves[ií]a|traves+era|rambla|glorieta'),
  street_('pol[ií]gono|pol\\.|parque|parc|edificio|barrio'), // solo si no hay una vía
];
const FORM = /(?:S\.?\s?L\.?\s?U\.?|S\.?\s?A\.?\s?U\.?|S\.?\s?L\.?\s?P\.?|S\.?\s?L\.?|S\.?\s?A\.?|S\.?\s?Coop\.?|Sociedad Limitada|Sociedad An[oó]nima)(?![\p{L}\d])/u;
const LEGAL = new RegExp('((?:[\\p{Lu}\\d][\\p{L}\\d&.\'’+-]*)(?:[ ,]+(?:[\\p{Lu}\\d&][\\p{L}\\d&.\'’+-]*|de|del|la|las|los|y|e|i|en|para)){0,9}?),? ' + FORM.source, 'gu');

/** Razón social y domicilio de un aviso legal, o null si algo no está claro. */
export function parseLegal(text, company, places = []) {
  const want = words(company);
  if (!want.length) return null;
  const names = [...text.matchAll(LEGAL)].filter((m) => {
    const got = words(m[1]);
    if (got.join('').includes(want.join(''))) return true;
    // Con nombres largos («Santander Consumer Finance…») no basta la primera palabra: sería otra empresa del grupo.
    return got.includes(want[0]) && (want.length < 3 || want.filter((w) => got.includes(w)).length > 1);
  });
  if (!names.length) return null;

  const re = /\b((?:0[1-9]|[1-4]\d|5[0-2])\d{3})\b/g;
  for (const m of text.matchAll(re)) {
    // El domicilio tiene que estar junto a la razón social o a la palabra que lo anuncia.
    const before = text.slice(Math.max(0, m.index - 130), m.index);
    const wide = text.slice(Math.max(0, m.index - 300), m.index);
    if (!/domicili|sede|direcci[oó]n|adre[cç]a|address|registered office/i.test(wide)) continue;
    // Se toma la última vía que aparece antes del código postal.
    let street = '';
    let at = 0;
    for (const type of STREETS) {
      for (let i = before.length - 1; i >= 0 && !street; i--) {
        if (i && !/[\s,:(]/.test(before[i - 1])) continue;
        const s = before.slice(i);
        if (type.test(s) && /\d|s\/n/i.test(s)) { street = s; at = i; }
      }
    }
    if (!street) continue;
    const province = win.ITSS_PROVINCES[Number(m[1].slice(0, 2)) - 1];
    street = street.replace(/[\s,.;:(–-]*(?:C\.?\s?P\.?|c[oó]digo postal)?[\s,.;:(–-]*$/i, '').replace(/\s+/g, ' ').trim();
    const after = text.slice(m.index + 5).replace(/^[\s,.;:()–-]+/, '');
    let town = (after.match(/^((?:[\p{Lu}][\p{L}'’·-]*|de|del|la|las|los|el|i|y)(?: (?:[\p{Lu}][\p{L}'’·-]*|de|del|la|las|los|el|i|y)){0,5})/u) || [''])[0]
      .replace(/ (?:España|Spain|Espanya|CIF|NIF|Tel|Teléfono|Inscrita|Con|Provincia|Correo|Email|E-mail|Datos|Registro)(?![\p{L}]).*$/iu, '').replace(/(?: (?:de|del|la|las|los|el|i|y))+$/, '');
    if (win.itssPlace(town).province !== province) {
      // «…, Madrid, 28001»: el municipio va antes. Si no se reconoce en ninguno de los dos sitios, hace falta al menos un nombre.
      const parts = street.split(/,\s*/);
      const last = parts[parts.length - 1];
      if (parts.length > 1 && win.itssPlace(last).province === province) { town = last; street = parts.slice(0, -1).join(', '); }
      else if (win.itssPlace((before.slice(0, at).match(/([\p{L} '’-]+),\s*$/u) || [])[1]?.replace(/^.*\ben\s+/, '')).province === province) town = before.slice(0, at).match(/([\p{L} '’-]+),\s*$/u)[1].replace(/^.*\ben\s+/, '').trim(); // «en Madrid, Paseo…, 28046»
      else if (!town || /^(?:España|Spain|Espanya|CIF|NIF|Tel)/i.test(town)) continue;
    }
    if (street.length < 6 || street.length > 60 || town.length > 60) continue;
    if (street.split('(').length !== street.split(')').length) continue;
    const near = names.sort((a, b) => Math.abs(a.index - m.index) - Math.abs(b.index - m.index))[0];
    // Se quita lo que se haya colado antes del nombre («Identidad Ejemplo S.L.»), salvo «Banco», «Grupo»…
    const parts = near[0].trim().split(' ');
    const named = plain(company).split(/[^a-z0-9]+/);
    while (parts.length > 2 && !named.includes(plain(parts[0]).replace(/[^a-z0-9]/g, '')) && !words(parts[0]).some((w) => w.startsWith(want[0]) || want[0].startsWith(w)) && !GENERIC.has(plain(parts[0]).replace(/[^a-z]/g, ''))) parts.shift();
    const legal = parts.join(' ');
    // Si la razón social tiene más palabras, puede ser otra empresa que se llama parecido: tiene que estar donde la oferta.
    const extra = words(legal.replace(FORM, '')).filter((w) => !want.some((x) => x.startsWith(w) || w.startsWith(x)));
    if (extra.length > 2 || (extra.length && !places.some((p) => win.itssPlace(p).province === province))) continue;
    if (legal.length > 60) continue;
    return { legal, address: street, cp: m[1], town: town.replace(/\s*\(.*$/, ''), province };
  }
  return null;
}

/** Webs posibles de una empresa: primero las de la oferta que llevan su nombre. */
export function candidates(company, descriptions) {
  const w = words(company);
  if (!w.length) return [];
  const own = [];
  for (const d of descriptions) {
    for (const m of String(d).matchAll(/(?:https?:\/\/|www\.|@)([a-z0-9.-]+\.[a-z]{2,10})\b/gi)) {
      const host = m[1].toLowerCase().replace(/^www\./, '');
      if (!NOT_OWN.test(host) && plain(host).replace(/-/g, '').includes(w[0])) own.push(host.split('.').slice(-2).join('.'));
    }
  }
  const all = plain(company.split(/[|(–]/)[0]).split(/[^a-z0-9]+/).filter((x) => x && !['spain', 'espana', 'sl', 'sa', 'slu', 'sau', 'group', 'grupo'].includes(x));
  const sig = all.filter((x) => w.includes(x));
  const base = [...new Set([all.join(''), all.join('-'), sig.join(''), w[0]])].filter((x) => x.length > 2);
  return [...new Set([...own, ...base.flatMap((b) => [b + '.es', b + '.com'])])].slice(0, 8);
}

async function get(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'es-ES,es;q=0.9' }, signal: AbortSignal.timeout(10000) });
  if (!r.ok || !/text\/(html|plain)/.test(r.headers.get('content-type') || '')) return null;
  const body = await r.text();
  return { url: r.url, body: body.slice(0, MAX_BYTES) };
}

// robots.txt: se respeta lo que se prohíbe a todos los robots.
async function robots(origin) {
  let txt = '';
  try { txt = (await get(origin + '/robots.txt'))?.body || ''; } catch (e) { /* sin robots.txt */ }
  const rules = [];
  let mine = false;
  let agents = false;
  for (const line of txt.split('\n')) {
    const m = line.replace(/#.*/, '').match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i);
    if (!m) continue;
    const k = m[1].toLowerCase();
    if (k === 'user-agent') { mine = (agents && mine) || m[2] === '*'; agents = true; continue; }
    agents = false;
    if (mine && m[2] && (k === 'disallow' || k === 'allow')) {
      const re = new RegExp('^' + m[2].replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\$(?!$)/g, '\\$'));
      rules.push({ re, len: m[2].length, ok: k === 'allow' });
    }
  }
  return (url) => {
    const u = new URL(url);
    const hit = rules.filter((r) => r.re.test(u.pathname + u.search)).sort((a, b) => b.len - a.len || b.ok - a.ok)[0];
    return !hit || hit.ok;
  };
}

async function search(company, descriptions, places, log) {
  const seen = new Set();
  for (const host of candidates(company, descriptions)) {
    let home;
    for (const h of ['www.' + host, host]) {
      try { home = await get('https://' + h + '/'); } catch (e) { /* no existe o no responde */ }
      if (home) break;
    }
    if (!home) { log.push(host + ': sin respuesta'); continue; }
    const origin = new URL(home.url).origin;
    const allowed = await robots(origin);
    const urls = [];
    for (const m of home.body.matchAll(/<a\b[^>]*?href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]{0,300}?)<\/a>/gi)) {
      if (!/aviso[\s-]*legal|av[ií]s[\s-]*legal|legal[\s-]*(?:notice|advice)|informaci[oó]n legal/i.test(m[2] + ' ' + m[1])) continue;
      try { urls.push(new URL(m[1].replace(/&amp;/g, '&'), home.url).href); } catch (e) { /* enlace roto */ }
    }
    for (const url of new Set([...urls.slice(0, 3), ...(urls.length ? [] : PATHS.map((p) => origin + p))])) {
      if (!url.startsWith('https://') || !allowed(url)) { log.push(url + ': robots.txt no lo permite'); continue; }
      if (seen.has(url)) continue;
      seen.add(url);
      let page;
      try { page = await get(url); } catch (e) { continue; }
      const found = page && page.url.startsWith('https://') && parseLegal(toText(page.body), company, places);
      if (found) return { ...found, source: page.url };
      if (page) log.push(page.url + ': sin datos claros');
      else log.push(url + ': no es una página');
    }
  }
  return null;
}

/** Empresas sin dirección, las de ofertas más recientes primero; las no encontradas se repiten a los 30 días. */
export function pending(jobs, data, now = Date.now()) {
  const names = [...new Set(jobs.slice().sort((a, b) => (a.first < b.first ? 1 : -1)).map((j) => j.company).filter(Boolean))];
  return names.filter((n) => !Object.hasOwn(data.companies, n) && !ANON.test(n) &&
    !(Object.hasOwn(data.tried || {}, n) && now - new Date(data.tried[n]) < RETRY_DAYS * 86400000));
}

async function main() {
  const max = Number(process.argv[2]) || 5;
  const save = process.argv.includes('--guardar');
  const { jobs } = JSON.parse(read('data/denunciadas.json'));
  const data = JSON.parse(read('data/empresas.json'));
  const today = new Date().toISOString().slice(0, 10);
  const queue = pending(jobs, data).slice(0, max);
  const total = queue.length;
  let n = 0;
  data.tried ||= {};
  await Promise.all(Array.from({ length: PARALLEL }, async () => {
    for (let name; (name = queue.shift());) {
      const descriptions = jobs.filter((j) => j.company === name).slice(0, 3).map((j) => {
        try { return JSON.parse(read('data/archivo/' + j.id + '.json')).description; } catch (e) { return ''; }
      });
      let hit = null;
      const log = [];
      try { hit = await search(name, descriptions, jobs.filter((j) => j.company === name).map((j) => j.location), log); } catch (e) { console.warn(name + ': ' + e.message); }
      if (hit) { data.companies[name] = { ...hit, found: today }; delete data.tried[name]; n++; }
      else data.tried[name] = today;
      console.log((hit ? '✓ ' : '– ') + name + (hit ? ' → ' + JSON.stringify(hit) : log.map((l) => '\n    ' + l).join('')));
    }
  }));
  console.log(n + ' de ' + total + ' empresas encontradas.');
  const sort = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => a[0].localeCompare(b[0], 'es')));
  if (save && total) writeFileSync(new URL('data/empresas.json', ROOT), JSON.stringify({ companies: sort(data.companies), tried: sort(data.tried) }, null, 1) + '\n');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
