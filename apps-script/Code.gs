/**
 * Publica automáticamente las denuncias confirmadas por LinkedIn (Google Apps Script).
 *
 * Cada 15 minutos lee en Gmail los correos "Report Illegal Content [Case: …]" o
 * "[Incidente: …]" (en inglés o en español) de
 * @cs.linkedin.com, saca el enlace de la oferta y el número de caso, y actualiza
 * data/denunciadas.json en GitHub.
 * La pestaña «Ofertas denunciadas» de index.html lee ese archivo.
 *
 * Además sigue cada denuncia (caso) hasta el final: lee toda la conversación con LinkedIn
 * (respuesta automática, decisión, recurso…) y guarda en denunciadas.json, por oferta, la
 * lista `reports` (número de caso, fechas, estado, decisión) y en data/casos/<caso>.json la
 * correspondencia completa SIN datos personales (ver redact_). Todo va en un solo commit.
 *
 * Propiedades del script (Configuración del proyecto → Propiedades del script):
 *   GITHUB_TOKEN   token fine-grained con "Contents: Read and write" solo en este repo
 *   GITHUB_REPO    p. ej. developingprogress/salarios-es
 *   GITHUB_BRANCH  la rama que publica GitHub Pages
 *
 * Instalación: apps-script/README.md.
 */
const DATA_PATH = 'data/denunciadas.json';
const CASES_DIR = 'data/casos/';
// Conversaciones con LinkedIn: en cada ejecución solo las que tienen correos nuevos desde la
// anterior (SCAN_PROP, con 2 h de margen), para no agotar la cuota diaria de Gmail; la primera
// vez, todas (FULL_QUERY) para rellenar el historial.
const MAIL_QUERY = '(from:cs.linkedin.com OR to:cs.linkedin.com)';
const SCAN_PROP = 'gmail_ultima_lectura';
const SCAN_MARGIN_MS = 2 * 60 * 60 * 1000;
const FULL_QUERY = '(from:cs.linkedin.com OR to:cs.linkedin.com)';
// v2: vuelve a leer todo una vez para recuperar los correos que versiones anteriores sobrescribían.
const BACKFILL_PROP = 'casos_backfill_v2';
const RECLASS_PROP = 'casos_reclasificados_v2';
const REPORT_EMAIL = 'salarios.es.rangos@gmail.com';
const COUNTRY = /^(spain|españa|espana)\b/;
const EU = /^(european union|uni[oó]n europea)\b/;

function prop_(k) {
  const v = PropertiesService.getScriptProperties().getProperty(k);
  if (!v) throw new Error('Falta la propiedad del script ' + k);
  return v;
}

function gh_(method, path, body) {
  const r = UrlFetchApp.fetch('https://api.github.com/repos/' + prop_('GITHUB_REPO') + path, {
    method: method,
    muteHttpExceptions: true,
    contentType: 'application/json',
    headers: {
      Authorization: 'Bearer ' + prop_('GITHUB_TOKEN'),
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    payload: body ? JSON.stringify(body) : undefined,
  });
  return { code: r.getResponseCode(), json: JSON.parse(r.getContentText() || '{}') };
}

function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8)
    .map((b) => ('0' + (b & 0xff).toString(16)).slice(-2)).join('').slice(0, 16);
}

function isoZ_(d) {
  return d.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

function parseMail_(subject, body) {
  const m = body.match(/(?:URL of the content|URL del contenido):?\s*(https:\S+)/i);
  const job = m && m[1].match(/^https:\/\/(?:[a-z]{2,3}\.|www\.)?linkedin\.com\/jobs\/view\/(\d{6,20})\/?/);
  if (!job) return null;
  const c = body.match(/(?:Where is this illegal|D[oó]nde es ilegal esto)\?*:?\s*([^\n]+)/i);
  const cs = String(subject).match(/(?:Case|Caso|Incidente):\s*([\d-]+)/i) ||
    body.match(/Reference\s*#\s*([\d-]+)/i);
  let country = c ? c[1].trim().toLowerCase() : '';
  // «Unión Europea» en el formulario, pero el texto dice que la oferta está dirigida a España.
  if (EU.test(country) && /(?:dirigid[ao] a|targeted at)\s+(?:España|Spain)\b/i.test(body)) country = 'españa';
  return { id: job[1], extra: extraJobs_(body, job[1]), country: country, caseNo: cs ? cs[1] : '', info: parseInfo_(body) };
}

/** Otras ofertas de la misma denuncia: el formulario admite más enlaces («Content URLs: …, …»). */
function extraJobs_(body, mainId) {
  const from = body.search(/(?:URL of the content|URL del contenido):?/i);
  const len = body.slice(from).search(/Where is this illegal|D[oó]nde es ilegal esto/i);
  if (from === -1 || len === -1) return [];
  const ids = [];
  const re = /linkedin\.com\/jobs\/view\/(\d{6,20})/g;
  const part = body.slice(from, from + len);
  let m;
  while ((m = re.exec(part))) if (m[1] !== mainId && ids.indexOf(m[1]) === -1) ids.push(m[1]);
  return ids;
}

/**
 * Datos que el userscript (2.3.0+) añade al final del mensaje de la denuncia y que LinkedIn
 * devuelve en el correo: "[Datos de la oferta] Puesto: … | Empresa: … | Ubicación: … | Sector: …".
 * Así no hace falta pedir la oferta a LinkedIn, que limita las peticiones desde Google (429).
 */
function parseInfo_(body) {
  const i = body.indexOf('[Datos de la oferta]');
  if (i === -1) return {};
  let t = body.slice(i + 20);
  const stop = t.search(/By checking this box|Al marcar esta casilla|\n\s*\n/i);
  if (stop !== -1) t = t.slice(0, stop);
  t = t.replace(/\s+/g, ' ');
  const keys = { puesto: 'title', empresa: 'company', 'ubicación': 'location', ubicacion: 'location', sector: 'sector' };
  const out = {};
  t.split(' | ').forEach((part) => {
    const m = part.match(/^\s*([^:]+):\s*(.*)$/);
    if (!m) return;
    const k = keys[m[1].trim().toLowerCase()];
    const v = m[2].replace(/[<>]/g, '').trim().slice(0, 90);
    if (k && v) out[k] = v;
  });
  return out;
}

/** Extrae puesto, empresa, ubicación y sector del HTML de una oferta (o null). */
function parseJobHtml_(html) {
  const clean = (s) => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);
  const grab = (re) => { const m = html.match(re); return m ? clean(m[1]) : ''; };
  // Criterios al final de la oferta: "Sector" / "Sectores" / "Industries".
  let sector = '';
  const re = /job-criteria-subheader[^>]*>([\s\S]*?)<\/h3>\s*<span[^>]*job-criteria-text[^>]*>([\s\S]*?)<\/span>/g;
  let m;
  while ((m = re.exec(html))) {
    if (/^(sector|sectores|industries|industria)$/i.test(clean(m[1]))) { sector = clean(m[2]); break; }
  }
  const info = {
    // h1 en /jobs/view/, h2 en la API para invitados.
    title: grab(/<h[12][^>]*top-card-layout__title[^>]*>([\s\S]*?)<\/h[12]>/),
    company: grab(/topcard__org-name-link[^>]*>([\s\S]*?)<\/a>/) ||
      grab(/topcard__flavor[^"]*"[^>]*>\s*([^<]{2,}?)\s*<\/span>/),
    location: grab(/topcard__flavor--bullet[^>]*>([\s\S]*?)<\/span>/),
    sector: sector,
  };
  // Último recurso: <meta property="og:title" content="Empresa hiring Puesto in Lugar | LinkedIn">.
  if (!info.title) {
    const og = grab(/<meta[^>]*property="og:title"[^>]*content="([^"]*)"/);
    const o = og.match(/^(.+?) (?:hiring|busca|contrata) (.+?)(?: (?:in|en) (.+?))?(?: \| LinkedIn)?$/i);
    if (o) {
      info.company = info.company || o[1];
      info.title = o[2];
      info.location = info.location || o[3] || '';
    }
  }
  return info.title || info.company ? info : null;
}

/**
 * Datos de la oferta desde LinkedIn: primero la página pública y, si LinkedIn la bloquea o
 * devuelve la pantalla de inicio de sesión, la API para invitados (jobs-guest).
 * Devuelve { info } o { err } con el motivo (se guarda en el JSON como info_err).
 */
function jobInfo_(id) {
  const urls = [
    'https://www.linkedin.com/jobs/view/' + id + '/',
    'https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/' + id,
  ];
  const errs = [];
  for (let i = 0; i < urls.length; i++) {
    try {
      const r = UrlFetchApp.fetch(urls[i], {
        muteHttpExceptions: true,
        followRedirects: true,
        headers: { 'Accept-Language': 'es-ES,es;q=0.9' },
      });
      const code = r.getResponseCode();
      if (code !== 200) { errs.push((i ? 'guest ' : 'view ') + code); continue; }
      const info = parseJobHtml_(r.getContentText());
      if (info) return { info: info };
      errs.push((i ? 'guest ' : 'view ') + 'sin datos');
    } catch (e) {
      errs.push((i ? 'guest ' : 'view ') + String(e.message || e).slice(0, 60));
    }
  }
  console.warn('Oferta ' + id + ': ' + errs.join(', '));
  return { err: errs.join(', ') };
}

/**
 * Rellena los datos que falten. Si LinkedIn no sirve la oferta, se vuelve a intentar más tarde,
 * sin límite de intentos pero con esperas crecientes: 15 min, 30 min, 1 h, 2 h… hasta 1 vez al día.
 */
const RETRY_BASE_MS = 15 * 60 * 1000;
const RETRY_MAX_MS = 24 * 60 * 60 * 1000;

function needsInfo_(j) {
  const complete = j.title && j.company && j.location !== undefined && j.sector !== undefined;
  if (complete) return false;
  // Sin info_err = lo intentó una versión anterior del script: se reintenta ya con la nueva.
  return !j.info_next || !j.info_err || new Date(j.info_next).getTime() <= Date.now();
}

function enrich_(j) {
  if (!needsInfo_(j)) return false;
  const res = jobInfo_(j.id);
  const info = res.info;
  if (info) ['title', 'company', 'location', 'sector'].forEach((k) => { if (!j[k]) j[k] = info[k] || ''; });
  if (j.title && j.company) {
    delete j.info_tries;
    delete j.info_next;
    delete j.info_err;
    return true;
  }
  j.info_err = res.err || 'sin título o empresa';
  j.info_tries = (j.info_tries || 0) + 1;
  const wait = Math.min(RETRY_MAX_MS, RETRY_BASE_MS * Math.pow(2, j.info_tries - 1));
  j.info_next = isoZ_(new Date(Date.now() + wait));
  return true;
}

// ------------------------- ¿sigue publicada? -------------------------------

// Cada oferta se comprueba como mucho una vez al día (una vez por semana si ya no está publicada),
// unas pocas por ejecución, con la API para invitados de LinkedIn. La hora de la última
// comprobación se guarda en las propiedades del script (no en GitHub), así solo se hace un commit
// cuando cambia el estado. Estados: active (publicada), closed («Ya no se aceptan solicitudes»),
// gone (LinkedIn devuelve 404/410: la oferta ya no existe; se confirma con dos comprobaciones).
const LIVE_PROP = 'linkedin_comprobadas';
const LIVE_PER_RUN = 12;
const LIVE_EVERY_H = 24;
const LIVE_EVERY_OFF_H = 7 * 24;
const LIVE_EVERY_REMOVED_H = 6; // LinkedIn dice que la ha retirado: se confirma cada 6 h hasta verlo
const LIVE_RECHECK_H = 1;
const RE_CLOSED = /closed-job|no longer accepting applications|ya no se aceptan solicitudes/i;

/** Estado de la oferta en LinkedIn y, si se ha podido leer, su HTML (para el archivo). */
function liveCheck_(id) {
  try {
    const r = UrlFetchApp.fetch('https://www.linkedin.com/jobs-guest/jobs/api/jobPosting/' + id, {
      muteHttpExceptions: true, followRedirects: true, headers: { 'Accept-Language': 'es-ES,es;q=0.9' },
    });
    const code = r.getResponseCode();
    if (code === 404 || code === 410) return { st: 'gone' };
    if (code !== 200) return { st: null }; // bloqueo o error temporal: no se cambia nada
    const html = r.getContentText();
    if (RE_CLOSED.test(html)) return { st: 'closed', html: html };
    return parseJobHtml_(html) ? { st: 'active', html: html } : { st: null };
  } catch (e) {
    return { st: null };
  }
}

// El mapa va repartido en 10 propiedades (por la última cifra del id): en una sola, con el límite
// de 9 KB, no caben más de unas 450 ofertas y se olvidaban las comprobaciones más antiguas.
// Cada entrada: id:hora[:marcas]. Marcas: g = 404 por confirmar; n = la última vez que se leyó en
// LinkedIn no mostraba el salario.
function readLiveMap_(props) {
  const m = {};
  const add = (s) => String(s || '').split(',').forEach((e) => {
    const p = e.split(':');
    const f = p[2] || '';
    if (p[0] && p[1]) m[p[0]] = { h: Number(p[1]) || 0, g: f.indexOf('g') !== -1, n: f.indexOf('n') !== -1 };
  });
  add(props.getProperty(LIVE_PROP)); // formato anterior, en una sola propiedad
  for (let d = 0; d < 10; d++) add(props.getProperty(LIVE_PROP + '_' + d));
  return m;
}

function writeLiveMap_(props, m) {
  for (let d = 0; d < 10; d++) {
    let ids = Object.keys(m).filter((id) => id.slice(-1) === String(d)).sort((a, b) => m[b].h - m[a].h);
    let s;
    do { // si algún día no cabe, se olvidan las más antiguas (se comprobarán antes)
      s = ids.map((id) => {
        const f = (m[id].g ? 'g' : '') + (m[id].n ? 'n' : '');
        return id + ':' + m[id].h + (f ? ':' + f : '');
      }).join(',');
      ids = ids.slice(0, Math.floor(ids.length * 0.9));
    } while (s.length > 8500);
    props.setProperty(LIVE_PROP + '_' + d, s);
  }
  props.deleteProperty(LIVE_PROP);
}

/** Comprueba unas pocas ofertas; devuelve cuántas han cambiado de estado. */
function saidRemoved_(j) {
  return (j.reports || []).some((r) => r.decision === 'retirada' || r.appeal_result === 'retirada') ? 1 : 0;
}

function checkLive_(jobs, props, arch) {
  const nowH = Math.floor(Date.now() / 3600000);
  const map = readLiveMap_(props);
  const due = (j) => {
    const c = map[j.id];
    if (!c) return true;
    const every = c.g ? LIVE_RECHECK_H : (j.live && j.live !== 'active' ? LIVE_EVERY_OFF_H
      : saidRemoved_(j) ? LIVE_EVERY_REMOVED_H : LIVE_EVERY_H);
    return nowH - c.h >= every;
  };
  let changed = 0;
  jobs.filter(due)
    // Primero las que LinkedIn dice haber retirado: así se confirma pronto si de verdad ya no están.
    .sort((a, b) => (saidRemoved_(b) - saidRemoved_(a)) || ((map[a.id] || { h: 0 }).h - (map[b.id] || { h: 0 }).h))
    .slice(0, LIVE_PER_RUN)
    .forEach((j) => {
      const res = liveCheck_(j.id);
      const st = res.st;
      // Primera vez que se lee la oferta y nadie ha enviado su copia: se archiva la de LinkedIn.
      let noPay = Boolean(map[j.id] && map[j.id].n);
      if (res.html && arch) {
        const a = archiveFromHtml_(j, res.html);
        if (a) {
          if (!j.archive) putArchive_(arch, j, a);
          else {
            try {
              checkPayAdded_(arch, j, a, st, noPay);
            } catch (e) { // sin la copia anterior no se puede comparar: se reintenta en la próxima comprobación
              console.warn('Salario añadido ' + j.id + ': ' + e.message);
            }
          }
          noPay = !a.salary;
        }
      }
      if (st === null) { // no se ha podido comprobar: se reintenta en unas horas, sin bloquear a las demás
        map[j.id] = { h: nowH - LIVE_EVERY_H + 3, g: Boolean(map[j.id] && map[j.id].g), n: noPay };
        return;
      }
      const pendingGone = st === 'gone' && j.live !== 'gone' && !(map[j.id] && map[j.id].g);
      map[j.id] = { h: nowH, g: pendingGone, n: noPay };
      if (pendingGone) return; // un 404 aislado no basta: se vuelve a comprobar en una hora
      if (j.live !== st) {
        j.live = st;
        j.live_since = isoZ_(new Date());
        changed++;
      }
    });
  writeLiveMap_(props, map);
  return changed;
}

// ------------------- ¿ha añadido la empresa el salario? --------------------

// Al leer cada oferta (sin peticiones de más) se compara con su copia archivada. Si la copia no
// indicaba el salario y la oferta ahora sí, se marca j.pay_added = { at, where, text } y la
// versión nueva se guarda aparte, en data/archivo/<id>-con-salario.json. La copia de la denuncia
// no se toca: es la prueba de cómo estaba la oferta. Ante la duda no se marca nada.
// Reglas parecidas a las de scripts/votar.mjs, que no se puede importar aquí. Aquí se admiten
// también sueldos por mes u hora y cifras sin moneda, porque además tienen que ser nuevas.
const PAY_CUR = '(?:€|\\$|£|\\b(?:eur|euros?|usd|gbp|chf)\\b)';
const PAY_NUM = '\\d{1,3}(?:[.,\\s]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d+)?';
const PAY_AMOUNT = '(?:' + PAY_CUR + '\\s?(?:' + PAY_NUM + ')(?:\\s?k\\b)?|(?:' + PAY_NUM + ')\\s?(?:k\\s?)?' + PAY_CUR + '|\\b\\d{2,3}(?:[.,]\\d)?\\s?k\\b)';
const PAY_WORD = '(?:salari\\w*|sueldo|sou\\b|retribuci\\w*|retributiv\\w*|remunera\\w*|salary|compensation|\\bpay\\b|\\bsba\\b|\\bwages?\\b)';
const PAY_PLAIN = '\\b\\d{2,3}[.,]?\\d{3}\\b(?![.,]?\\d)';
const RE_PAY_FIELD = new RegExp(PAY_AMOUNT + '\\s?/\\s?(?:año|mes|hora|yr|year|month|mo|hr|hour)', 'i');
const RE_PAY_TEXT = new RegExp(
  PAY_WORD + '[^\\n]{0,60}?(' + PAY_AMOUNT + '|' + PAY_PLAIN + ')|(' + PAY_AMOUNT + '|' + PAY_PLAIN + ')[^\\n]{0,15}\\b(?:brut[oa]s?|gross|b/a)', 'gi');
const RE_NOT_PAY = /formaci|training|learning|budget|presupuesto|b[oó]nus|referral|recomend|comida|meal|gimnasio|gym|transport|ticket|cheque|seguro|insurance|equipment|home office|flexible|stipend|ayuda|mill[oó]n|million|billion/i;
const RE_PAY_ABROAD = /\b(?:franc\w+|german\w*|alemania|poland|polonia|portugal|ital\w+|netherlands|ireland|irlanda|uk|united kingdom|reino unido|united states|usa?|estados unidos|canada|m[eé]xico|india|romania)\b/i;
const RE_TEXT_CUT = /(?:…|\.\.\.)\s*(?:ver )?(?:m[aá]s|more)\s*$/i;

const oneLine_ = (s) => String(s || '').replace(/\s+/g, ' ').trim();

/** Cifra de un importe: «30.000,00 €» → 30000, «50k» → 50000. */
function payValue_(amount) {
  const m = amount.match(new RegExp(PAY_NUM));
  if (!m) return 0;
  const n = Number(m[0].replace(/[.,]\d{1,2}$/, '').replace(/[.,\s]/g, ''));
  return /\d\s?k\b/i.test(amount) ? n * 1000 : n;
}

/** Todas las cifras de un texto, para saber si un importe ya estaba en la copia. */
function numbersIn_(text) {
  const out = {};
  (String(text || '').match(new RegExp('(?:' + PAY_NUM + ')(?:\\s?k\\b)?', 'gi')) || []).forEach((x) => { out[payValue_(x)] = true; });
  return out;
}

/** Primer sueldo del texto cuya cifra no estaba en la copia anterior, o ''. */
function newPayInText_(now, before) {
  const text = String(now || '').replace(/\u00a0/g, ' ');
  const known = numbersIn_(String(before || '').replace(/\u00a0/g, ' '));
  const re = new RegExp(RE_PAY_TEXT.source, 'gi');
  let m;
  while ((m = re.exec(text))) {
    const n = payValue_(m[1] || m[2]);
    const end = m.index + m[0].length;
    const hourly = /^\s?(?:brut[oa]s?\s?)?(?:\/|por|la|per|an)\s?(?:h\b|hora|hour)/i.test(text.slice(end, end + 25));
    const ok = hourly ? n >= 7 && n <= 200 : n >= 900 && n <= 400000;
    const around = text.slice(Math.max(0, m.index - 150), end + 150);
    if (ok && !known[n] && !RE_NOT_PAY.test(text.slice(m.index, end + 20)) && !RE_PAY_ABROAD.test(around)) {
      // Con unas palabras de contexto delante: «entre 55.000 y 63.000 euros brutos».
      const line = text.lastIndexOf('\n', m.index) + 1;
      let from = Math.max(line, m.index - 40);
      if (from > line) from = text.indexOf(' ', from) + 1 || m.index;
      return cut_(oneLine_((from > line ? '…' : '') + text.slice(Math.min(from, m.index)).split('\n')[0]), 160);
    }
  }
  return '';
}

/**
 * «a» es la oferta tal como está ahora en LinkedIn. noPay: la última lectura de LinkedIn no
 * mostraba el campo de salario. Hace falta si la copia es de quien denunció: puede no llevar el
 * campo aunque LinkedIn lo mostrara, y eso no es un cambio de la empresa.
 */
function checkPayAdded_(arch, j, a, st, noPay) {
  if (j.pay_added) return;
  // En las ofertas cerradas solo cuenta el texto: junto a ellas LinkedIn enseña otras ofertas.
  const field = st === 'active' && RE_PAY_FIELD.test(a.salary) && (noPay || j.archive.source === 'linkedin');
  if (!field && !newPayInText_(a.description, '')) return; // lo normal: no hace falta leer la copia
  const path = ARCHIVE_DIR + j.id + '.json';
  const raw = typeof arch.files[path] === 'string' ? arch.files[path] : readFile_(path, arch.branch);
  if (!raw) return;
  const old = JSON.parse(raw);
  // La copia ya indicaba un salario (en el campo o en el texto): no es una corrección.
  if (RE_PAY_FIELD.test(old.salary || '') || newPayInText_(old.description, '')) return;
  const inText = RE_TEXT_CUT.test(old.description || '') ? '' : newPayInText_(a.description, old.description);
  if (!field && !inText) return;
  const amounts = oneLine_(a.salary).match(new RegExp(PAY_AMOUNT + '.*', 'i'));
  j.pay_added = { at: a.captured, where: field ? 'campo' : 'texto', text: field ? cut_(amounts[0], 160) : inText };
  arch.files[ARCHIVE_DIR + j.id + '-con-salario.json'] = JSON.stringify(a, null, 1) + '\n';
  arch.pay = (arch.pay || 0) + 1;
}

// ------------------------------ archivo ------------------------------------

// Copia de cada oferta denunciada, para que la prueba quede aunque la empresa o LinkedIn la
// borren. Dos fuentes:
//  - «denunciante»: el userscript la envía (doPost, ev:'archive') al rellenar la denuncia, tal
//    como la ve quien denuncia. Se guarda en la hoja «archivo» y solo se publica cuando LinkedIn
//    confirma por correo una denuncia de esa oferta hecha alrededor de esa hora (así nadie puede
//    publicar nada sin denunciar). Gana la primera.
//  - «linkedin»: si no llega la del userscript, la primera vez que checkLive_ lee la oferta en la
//    API pública de LinkedIn se guarda esa.
// Se publica en data/archivo/<id de la oferta>.json y en denunciadas.json se marca j.archive.
const ARCHIVE_DIR = 'data/archivo/';
const ARCHIVE_SHEET = 'archivo';
const ARCHIVE_KEEP_MS = 3 * 86400000;       // copias sin denuncia confirmada: se borran a los 3 días
const ARCHIVE_BEFORE_MS = 10 * 60000;       // la denuncia puede llegar hasta 10 min «antes» (relojes)
const ARCHIVE_AFTER_MS = 2 * 86400000;      // … y hasta 2 días después de rellenar el formulario
const ARCHIVE_MAX_ROWS = 3000;
const ARCHIVE_DESC_MAX = 30000;

const cut_ = (s, n) => String(s == null ? '' : s).replace(/\u0000/g, '').trim().slice(0, n);

/** HTML de la descripción → texto con saltos de línea. */
function html2text_(html) {
  return String(html || '')
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\s*li[^>]*>/gi, '\n• ')
    .replace(/<\/\s*(p|div|ul|ol|h[1-6])\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** Copia de la oferta a partir del HTML de la API pública de LinkedIn (o null si no hay descripción). */
function archiveFromHtml_(j, html) {
  // La descripción va de <div class="show-more-less-html__markup…"> al último </div> antes del
  // botón «Ver más» (puede llevar <div> dentro).
  let description = '';
  const open = html.search(/<div[^>]*show-more-less-html__markup/);
  if (open !== -1) {
    const start = html.indexOf('>', open) + 1;
    let end = html.indexOf('show-more-less-html__button', start);
    if (end === -1) end = html.indexOf('</section', start);
    if (end !== -1) end = html.lastIndexOf('</div>', end);
    if (end > start) description = html2text_(html.slice(start, end));
  }
  if (description.length < 40) return null;
  const info = parseJobHtml_(html) || {};
  const criteria = [];
  const re = /job-criteria-subheader[^>]*>([\s\S]*?)<\/h3>\s*<span[^>]*job-criteria-text[^>]*>([\s\S]*?)<\/span>/g;
  let c;
  while ((c = re.exec(html))) criteria.push({ k: cut_(html2text_(c[1]), 80), v: cut_(html2text_(c[2]), 200) });
  const sal = html.match(/compensation__salary[^>]*>([\s\S]*?)<\/div>/);
  return {
    id: j.id,
    url: 'https://www.linkedin.com/jobs/view/' + j.id + '/',
    source: 'linkedin',
    captured: isoZ_(new Date()),
    case: '',
    title: cut_(info.title || j.title, 300),
    company: cut_(info.company || j.company, 300),
    location: cut_(info.location || j.location, 300),
    salary: sal ? cut_(html2text_(sal[1]), 200) : '',
    criteria: criteria.slice(0, 12),
    description: cut_(description, ARCHIVE_DESC_MAX),
  };
}

function putArchive_(arch, j, a) {
  arch.files[ARCHIVE_DIR + j.id + '.json'] = JSON.stringify(a, null, 1) + '\n';
  j.archive = { captured: a.captured, source: a.source };
  arch.n++;
}

function archiveSheet_() {
  const ss = joinSheet_().getParent();
  let sh = ss.getSheetByName(ARCHIVE_SHEET);
  if (!sh) {
    sh = ss.insertSheet(ARCHIVE_SHEET);
    sh.appendRow(['recibida', 'oferta', 'datos']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Capturas de pantalla (userscript 2.5.0+): JPEG del panel de la oferta con una franja de datos.
// Se guardan en una carpeta de Google Drive de esta cuenta y, cuando LinkedIn confirma la
// denuncia, el JPEG original se publica en data/archivo/<id>.jpg con su SHA-256, para que
// cualquiera (un juzgado, la Inspección) pueda descargarlo y comprobar que no se ha tocado.
// Las capturas sin denuncia confirmada no se publican nunca.
const SHOTS_FOLDER_PROP = 'CAPTURAS_FOLDER';
const SHOT_MAX_BYTES = 5 * 1024 * 1024;

function shotsFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(SHOTS_FOLDER_PROP);
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) { /* borrada: se crea otra */ }
  }
  const f = DriveApp.createFolder('Salario Claro – capturas de ofertas (privado)');
  props.setProperty(SHOTS_FOLDER_PROP, f.getId());
  return f;
}

const hex_ = (bytes) => bytes.map((b) => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
const stamp_ = (d) => Utilities.formatDate(d, 'UTC', "yyyyMMdd'T'HHmmss'Z'");

function saveShot_(id, shot, got) {
  const b64 = String(shot.image || '');
  if (!/^\/9j\//.test(b64)) throw new Error('no es un JPEG');
  const bytes = Utilities.base64Decode(b64);
  if (bytes.length > SHOT_MAX_BYTES) throw new Error('demasiado grande');
  const sha = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes));
  const m = shot.meta || {};
  const meta = {
    job_id: id,
    received: isoZ_(got),
    sha256: sha,
    sha256_client: cut_(m.image_sha256, 64),
    bytes: bytes.length,
    width: Number(m.width) || 0,
    height: Number(m.height) || 0,
    captured_client: cut_(m.captured_client, 40),
    tz: cut_(m.tz, 60),
    utc_offset_min: Number(m.utc_offset_min) || 0,
    page_url: cut_(m.page_url, 300),
    user_agent: cut_(m.user_agent, 300),
    viewport: cut_(m.viewport, 40),
    script: cut_(m.script, 30),
    text_sha256: cut_(m.text_sha256, 64),
  };
  const file = shotsFolder_().createFile(
    Utilities.newBlob(bytes, 'image/jpeg', id + '_pendiente_' + stamp_(got) + '.jpg'));
  file.setDescription(JSON.stringify(meta));
  meta.file = file.getId();
  return meta;
}

/**
 * Publica el JPEG original (byte a byte, mismo SHA-256) junto a la copia: data/archivo/<id>.jpg.
 * Solo capturas de denuncias confirmadas por LinkedIn. Devuelve true si lo ha añadido al commit.
 */
// Solo se publican capturas hechas con un userscript que ya quita a las personas (nombres y
// fotos de reclutadores, contactos…). Las anteriores se quedan en el Drive privado.
const SHOT_PUBLIC_MIN = '2.8.3';
function verGte_(v, min) {
  const a = (String(v || '').match(/\d+/g) || []).map(Number);
  const b = min.split('.').map(Number);
  for (let i = 0; i < b.length; i++) {
    if ((a[i] || 0) !== b[i]) return (a[i] || 0) > b[i];
  }
  return true;
}
function shotScript_(file) {
  try { return JSON.parse(file.getDescription() || '{}').script || ''; } catch (e) { return ''; }
}

function attachShotFile_(arch, j, a, file) {
  if (!file || !a.screenshot) return false;
  if (!verGte_(shotScript_(file), SHOT_PUBLIC_MIN)) return false;
  const bytes = file.getBlob().getBytes();
  const sha = hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes));
  if (sha !== a.screenshot.sha256) { console.warn('Captura ' + j.id + ': el SHA-256 no coincide, no se publica'); return false; }
  const name = j.id + '.jpg';
  arch.files[ARCHIVE_DIR + name] = { base64: Utilities.base64Encode(bytes) };
  a.screenshot.file = name;
  j.archive.file = true;
  return true;
}

/**
 * Capturas ya archivadas antes de que se publicaran los archivos: busca su JPEG en Drive
 * («<id>_caso-…») y lo publica. Unas pocas por ejecución, para no hacer commits enormes.
 */
const SHOT_BACKFILL_PER_RUN = 8;
function backfillShotFiles_(jobs, arch, branch) {
  const todo = Object.keys(jobs).map((k) => jobs[k])
    .filter((j) => j.archive && j.archive.shot && !j.archive.file && !j.archive.file_missing)
    .slice(0, SHOT_BACKFILL_PER_RUN);
  if (!todo.length) return;
  const folder = shotsFolder_();
  todo.forEach((j) => {
    const path = ARCHIVE_DIR + j.id + '.json';
    const raw = typeof arch.files[path] === 'string' ? arch.files[path] : readFile_(path, branch);
    if (!raw) { j.archive.file_missing = true; arch.n++; return; }
    const a = JSON.parse(raw);
    let done = false;
    const it = folder.searchFiles('title contains "' + j.id + '_caso-" and trashed = false');
    while (!done && it.hasNext()) {
      done = attachShotFile_(arch, j, a, it.next());
    }
    if (done) {
      arch.files[path] = JSON.stringify(a, null, 1) + '\n';
    } else {
      j.archive.file_missing = true; // no se vuelve a buscar
    }
    arch.n++;
  });
}

/** Huella y datos de una captura (el archivo va aparte, ver attachShotFile_). */
function shotPublic_(m) {
  return {
    sha256: m.sha256,
    sha256_match: m.sha256 === m.sha256_client,
    bytes: m.bytes, width: m.width, height: m.height,
    // Sin zona horaria, navegador ni ventana: se quedan en la descripción del archivo en Drive.
    received: m.received, captured_client: m.captured_client,
    text_sha256: m.text_sha256,
  };
}

function shotFile_(m) {
  try { return m && m.file ? DriveApp.getFileById(m.file) : null; } catch (e) { return null; }
}

/** Denuncia confirmada: el nombre del archivo y su descripción llevan el número de caso. */
function shotConfirm_(m, caseNo) {
  const f = shotFile_(m);
  if (!f) return;
  f.setName(m.job_id + '_caso-' + caseNo + '_' + stamp_(new Date(m.received)) + '.jpg');
  f.setDescription(JSON.stringify(Object.assign({}, m, { file: undefined, case: caseNo })));
}

function shotTrash_(m) {
  const f = shotFile_(m);
  if (f) f.setTrashed(true);
}

/** Ejecútalo una vez a mano tras pegar este Code.gs: pide el permiso de Google Drive y crea la carpeta. */
function setupCapturas() {
  Logger.log('Carpeta de capturas: ' + shotsFolder_().getUrl());
}

/** Copia enviada por el userscript: se valida y se deja pendiente en la hoja. */
function archiveReceive_(data) {
  const job = data.job || {};
  const id = String(job.id || '');
  const description = cut_(job.description, ARCHIVE_DESC_MAX);
  if (!/^\d{6,20}$/.test(id) || description.length < 40) return json_({ ok: false });
  const rec = {
    title: cut_(job.title, 300),
    company: cut_(job.company, 300),
    location: cut_(job.location, 300),
    salary: cut_(job.salary, 200),
    lang: cut_(job.lang, 10),
    v: cut_(data.v, 30),
    description: description,
  };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_({ ok: false });
  try {
    const sh = archiveSheet_();
    const rows = sh.getLastRow() - 1;
    if (rows >= ARCHIVE_MAX_ROWS) return json_({ ok: false, full: true });
    // Como mucho 3 copias pendientes por oferta (reintentos, varias personas).
    const ids = rows > 0 ? sh.getRange(2, 2, rows, 1).getValues() : [];
    if (ids.filter((r) => String(r[0]) === id).length >= 3) return json_({ ok: true });
    const got = new Date();
    if (job.shot && job.shot.image) {
      try {
        rec.shot = saveShot_(id, job.shot, got);
      } catch (err) {
        rec.shot_err = cut_(err.message || err, 200);
        console.warn('Captura de ' + id + ': ' + rec.shot_err);
      }
    } else if (job.shot && job.shot.err) {
      rec.shot_err = cut_(job.shot.err, 200);
    }
    sh.appendRow([got, "'" + id, JSON.stringify(rec)]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/**
 * Publica las copias del userscript cuya denuncia ya ha confirmado LinkedIn. Sustituye una copia
 * «linkedin» (posterior) pero nunca otra «denunciante». Borra de la hoja lo publicado y lo caducado.
 */
function publishPendingArchives_(jobs, arch, branch) {
  const sh = archiveSheet_();
  const n = sh.getLastRow() - 1;
  if (n < 1) return;
  const rows = sh.getRange(2, 1, n, 3).getValues();
  const drop = [];
  rows.forEach((r, i) => {
    const got = r[0] instanceof Date ? r[0] : new Date(r[0]);
    const id = String(r[1]).replace(/^'/, '');
    const j = jobs[id];
    const t = got.getTime();
    let rec = null;
    try { rec = JSON.parse(r[2]); } catch (e) { rec = null; }
    const rep = j && (j.reports || []).slice().sort((a, b) => (a.reported < b.reported ? -1 : 1)).find((x) => {
      const d = Date.parse(x.reported);
      return d >= t - ARCHIVE_BEFORE_MS && d <= t + ARCHIVE_AFTER_MS;
    });
    if (!rep || !rec) {
      if (Date.now() - t > ARCHIVE_KEEP_MS || isNaN(t) || !rec) {
        if (rec && rec.shot) { try { shotTrash_(rec.shot); } catch (e) { /* nada */ } }
        drop.push(i);
      }
      return;
    }
    if (rec.shot) { try { shotConfirm_(rec.shot, rep.case); } catch (e) { console.warn('Captura ' + id + ': ' + e.message); } }
    const path = ARCHIVE_DIR + id + '.json';
    if (!j.archive || (j.archive.source === 'linkedin' && t < Date.parse(j.archive.captured))) {
      const a = {
        id: id,
        url: 'https://www.linkedin.com/jobs/view/' + id + '/',
        source: 'denunciante',
        captured: isoZ_(got),
        case: rep.case,
        // Puesto/empresa/ubicación ya conocidos (correo o LinkedIn) mandan; lo del userscript es el respaldo.
        title: j.title || rec.title || '',
        company: j.company || rec.company || '',
        location: j.location || rec.location || '',
        salary: rec.salary || '',
        criteria: [],
        description: rec.description,
      };
      if (rec.shot) a.screenshot = Object.assign(shotPublic_(rec.shot), { case: rep.case });
      putArchive_(arch, j, a);
      if (a.screenshot) {
        j.archive.shot = true;
        if (attachShotFile_(arch, j, a, shotFile_(rec.shot))) arch.files[path] = JSON.stringify(a, null, 1) + '\n';
      }
    } else if (rec.shot && !j.archive.shot) {
      // Ya hay copia del texto, pero sin captura: se le añade esta.
      const raw = (typeof arch.files[path] === 'string' && arch.files[path]) || readFile_(path, branch);
      if (raw) {
        const a = JSON.parse(raw);
        a.screenshot = Object.assign(shotPublic_(rec.shot), { case: rep.case });
        j.archive.shot = true;
        attachShotFile_(arch, j, a, shotFile_(rec.shot));
        arch.files[path] = JSON.stringify(a, null, 1) + '\n';
        arch.n++;
      }
    }
    // Las demás capturas de denuncias confirmadas se quedan en Drive (con su caso) como prueba extra.
    drop.push(i);
  });
  // De abajo arriba para que no se muevan las filas que quedan por borrar.
  drop.reverse().forEach((i) => sh.deleteRow(i + 2));
}

// ------------------------------ casos -------------------------------------

const RE_AUTO = /auto-?response|respuesta autom[aá]tica|we['’]ve received your report|hemos recibido tu denuncia/i;
// Decisión de LinkedIn. Reglas por palabras clave (inglés y español); si un correo de LinkedIn
// no encaja en ninguna, el caso queda como «respondida (sin clasificar)» y se puede leer entero.
const RE_REMOVED = /(we|we['’]ve|we have|hemos)\s+(removed|taken down|restricted|eliminado|retirado|restringido|suprimido)|(has been|was|ha sido|fue)\s+(removed|taken down|restricted|eliminad[ao]|retirad[ao]|restringid[ao])|(took|taken|tomado|adoptado)\s+(action|medidas)|no longer (available|visible)|ya no (est[aá] disponible|es visible)|\b(and|y)\s+(removed|eliminado|retirado|retiramos|eliminamos)\b|\bremoved (it|the (reported )?(content|post|posting|job))\b|\blo (hemos )?(eliminado|retirado)\b/i;
const RE_REJECTED = /(does not|doesn['’]t|did not|didn['’]t)\s+(violate|go against|breach|find)|no\s+(infringe|incumple|viola|vulnera|contraviene)|no hemos (encontrado|detectado|podido confirmar)|not (be )?taking (any )?action|no (vamos a tomar|tomaremos|adoptaremos|podemos tomar) (ninguna )?medida|unable to take action|no action (will be|was) taken|isn['’]t illegal|no es ilegal|not illegal|(isn['’]t|is not|wasn['’]t|was not) in violation|no (infringe|incumple|vulnera) (nuestras|las)|\b(complies|comply) with (our|linkedin)|(?<!\bno )\bcumple (con )?(nuestras|las)|(unable to|could not|couldn['’]t|cannot|can['’]t) (determine|conclude|establish|confirm) that [^.]{0,80}\b(illegal|unlawful|violat)/i;
// Retirada o medida negada («we have not taken action», «no hemos eliminado…»): es un rechazo. Se
// busca antes que RE_REMOVED, que si no la tomaría por una retirada («taken action»).
const RE_NOT_REMOVED = /(\bnot|n['’]t|\bno)\s+(?:(?:be|been|to|yet|has|have|had|ha|han|hemos|sido|se|lo|la|será|vamos a)\s+){0,3}(?:remov(?:e|ed|ing)|tak(?:e|en|ing) (?:any |further )?action|tak(?:e|en|ing) (?:it |this |the content )?down|restrict(?:ed)?|elimin(?:ar|ado|ada|aremos)|retir(?:ar|ado|ada|aremos)|restring(?:ir|ido|ida)|(?:tomado|adoptado) (?:ninguna )?medidas?)\b|\bno action (?:has been|will be|was|is being) taken/gi;

function caseFromSubject_(subject) {
  const m = String(subject || '').match(/(?:Case|Caso|Incidente)\s*:?\s*#?\s*([\d][\d-]{4,})/i);
  return m ? m[1] : '';
}

function isLinkedIn_(msg) {
  return /@cs\.linkedin\.com>?\s*$/i.test(String(msg.getFrom() || '').trim());
}

/**
 * Quita datos personales antes de publicar: el nombre del miembro (sale en «estaba dirigido a …»
 * / «intended for …» y en el saludo), direcciones de correo salvo la del proyecto, teléfonos,
 * enlaces que no sean ofertas de LinkedIn (los de ayuda pueden llevar tokens de sesión), texto
 * citado de correos anteriores y el pie legal.
 */
function redact_(text, extraNames) {
  let t = String(text || '').replace(/\r/g, '');
  const names = (extraNames || []).slice();
  const grab = (re) => { const m = t.match(re); if (m && m[1]) names.push(m[1].trim()); };
  grab(/(?:estaba dirigido a|was intended for|is intended for|iba dirigido a)\s+([^.\n<]{2,60})/i);
  grab(/^\s*(?:Hola|Hi|Hello|Dear|Estimad[oa])\s+([^,\n]{2,40}),/im);
  // Citas de correos anteriores: se cortan en «On … wrote:» / «El … escribió:» o líneas con «>».
  const cut = t.search(/^\s*(On .{5,200}wrote:|El .{5,200}escribi[oó]:|-{2,}\s*(Original Message|Mensaje original)\s*-{2,}|From:\s.+@)/im);
  if (cut > 0) t = t.slice(0, cut);
  t = t.split('\n').filter((l) => !/^\s*>/.test(l)).join('\n');
  // Pie legal y enlaces de baja.
  const foot = t.search(/^\s*(Pol[ií]tica de privacidad|Privacy Policy)\b/im);
  if (foot > 0) t = t.slice(0, foot);
  t = t.split('\n').filter((l) => !/(estaba dirigido a|was intended for|is intended for|Descubre por qu[eé]|Learn why we included)/i.test(l)).join('\n');
  names.map((n) => String(n || '').trim()).filter((n) => n.length >= 3 && !/linkedin/i.test(n)).forEach((n) => {
    const esc = n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    t = t.replace(new RegExp('(^|[^\\wÀ-ÿ])' + esc + '(?=$|[^\\wÀ-ÿ])', 'gi'), '$1[denunciante]');
  });
  t = t.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, (e) => (e.toLowerCase() === REPORT_EMAIL ? e : '[correo]'));
  t = t.replace(/https?:\/\/[^\s<>()"]+/gi, (u) => // con coma final en las listas de enlaces
    /^https:\/\/(www\.|[a-z]{2}\.)?linkedin\.com\/jobs\/view\/\d+\/?[,;.]?$/i.test(u) ? u : '[enlace]');
  t = t.replace(/<\s*\[enlace\]\s*>/g, '[enlace]');
  t = t.replace(/(\+?\d[\d ().-]{7,}\d)/g, (m) => {
    const digits = m.replace(/\D/g, '');
    if (digits.length < 9 || /\d\.\d{3}\b/.test(m) || /^\d{6}-\d{6}$/.test(m.trim()) || /^\d{10,20}$/.test(m.trim())) return m;
    return '[teléfono]';
  });
  t = t.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return t.slice(0, 12000);
}

/** Estado y decisión de un caso a partir de sus mensajes (ordenados por fecha). */
/**
 * Los correos de LinkedIn con una respuesta traen la conversación entera («Hilo de discusión» /
 * «Discussion Thread»), de la más nueva a la más antigua, incluida la respuesta automática.
 * Devuelve las respuestas de personas de LinkedIn (la más nueva primero) y la fecha de la denuncia.
 */
const RE_DIGEST_HEAD = /^[ \t]*(Respuesta autom[aá]tica|Auto-Response|Respuesta|Response|Miembro|Member)\b[^\n]*?(\d{1,2})\/(\d{1,2})\/(\d{4})[ \t]+(\d{1,2}):(\d{2})[^\n]*$/gim;

function digest_(text) {
  const t = String(text || '');
  const heads = [];
  let m;
  RE_DIGEST_HEAD.lastIndex = 0;
  while ((m = RE_DIGEST_HEAD.exec(t))) heads.push({ m: m, start: m.index, end: m.index + m[0].length });
  if (!heads.length) return null;
  const replies = [];
  let member = '';
  heads.forEach((h, i) => {
    const kind = h.m[1].toLowerCase();
    const body = t.slice(h.end, i + 1 < heads.length ? heads[i + 1].start : t.length);
    if (/^(respuesta|response)$/.test(kind)) replies.push(body.trim());
    if (/^(miembro|member)$/.test(kind)) {
      // Español: dd/mm/aaaa; inglés: mm/dd/aaaa. LinkedIn indica la hora en CST (UTC-6).
      const es = kind === 'miembro';
      const day = Number(es ? h.m[2] : h.m[3]);
      const mon = Number(es ? h.m[3] : h.m[2]);
      const d = new Date(Date.UTC(Number(h.m[4]), mon - 1, day, Number(h.m[5]) + 6, Number(h.m[6])));
      if (!isNaN(d)) member = isoZ_(d);
    }
  });
  return { replies: replies, member: member };
}

/** Texto en el que buscar la decisión: la última respuesta de una persona de LinkedIn. */
function replyText_(m) {
  const dg = digest_(m.text);
  if (!dg) return { text: m.text, auto: m.auto };
  return { text: dg.replies[0] || '', auto: !dg.replies.length };
}

/**
 * LinkedIn a veces avisa de que el caso ha cambiado sin incluir ninguna respuesta: el correo solo
 * repite la confirmación automática, pero llega horas después de la denuncia. Hay que mirar el caso
 * en el Centro de ayuda, así que no puede quedar como «sin decisión».
 */
const SILENT_UPDATE_MS = 60 * 60 * 1000;

function silentUpdate_(m) {
  const dg = digest_(m.text);
  return Boolean(dg && !dg.replies.length && dg.member &&
    Date.parse(m.date) - Date.parse(dg.member) > SILENT_UPDATE_MS);
}

/** Fecha de la denuncia: el primer correo o, si es anterior, la fecha que figura en la conversación. */
function reportedDate_(msgs) {
  let d = msgs[0].date;
  msgs.forEach((m) => {
    const dg = m.from === 'linkedin' ? digest_(m.text) : null;
    // Solo si es claramente anterior (la fecha de la conversación no lleva segundos).
    if (dg && dg.member && Date.parse(dg.member) < Date.parse(d) - 10 * 60000) d = dg.member;
  });
  return d;
}

function classify_(msgs) {
  const out = { status: 'recibida', decision: '', decided: '', appeal: '', appeal_result: '' };
  msgs.forEach((m) => {
    if (m.from === 'denunciante') {
      if (out.decision === 'rechazada' && !out.appeal) out.appeal = m.date;
      return;
    }
    const r = replyText_(m);
    const rest = r.text.replace(RE_NOT_REMOVED, ' ');
    const removed = RE_REMOVED.test(rest);
    const rejected = !removed && (rest !== r.text || RE_REJECTED.test(r.text));
    if (removed || rejected) {
      const d = removed ? 'retirada' : 'rechazada';
      if (out.appeal && m.date > out.appeal) out.appeal_result = d;
      out.status = 'resuelta';
      out.decision = d;
      out.decided = m.date;
    } else if ((!r.auto || silentUpdate_(m)) && out.status !== 'resuelta') {
      out.status = 'respondida';
    }
  });
  return out;
}

/** Lee las conversaciones con LinkedIn y devuelve { casos } agrupados por número de caso. */
function readCases_(query) {
  const cases = {};
  for (let start = 0; start < 2000; start += 100) {
    const threads = GmailApp.search(query, start, 100);
    // Una sola llamada para los mensajes de las 100 conversaciones (la cuota cuenta llamadas).
    const all = threads.length ? GmailApp.getMessagesForThreads(threads) : [];
    all.forEach((msgs) => {
      let threadCase = '';
      let first = null;
      msgs.forEach((msg) => {
        const subject = msg.getSubject();
        const body = msg.getPlainBody() || '';
        const from = String(msg.getFrom() || '');
        const linkedin = /@cs\.linkedin\.com>?\s*$/i.test(from.trim());
        let caseNo = caseFromSubject_(subject);
        if (!caseNo && linkedin) {
          const r = body.match(/Reference\s*#\s*([\d-]{5,})/i);
          if (r) caseNo = r[1];
        }
        caseNo = caseNo || threadCase;
        if (!caseNo) return;
        threadCase = threadCase || caseNo;
        const c = cases[caseNo] = cases[caseNo] || { caseNo: caseNo, job: '', extra: [], country: '', info: {}, msgs: [] };
        if (linkedin && !c.job) {
          const p = parseMail_(subject, body);
          if (p) { c.job = p.id; c.extra = p.extra; c.country = p.country; c.info = p.info; }
        }
        // Nombre del miembro en la cabecera del correo («Para: Nombre <…>») para taparlo.
        const toName = (String(msg.getTo() || '').match(/^\s*"?([^"<@]{2,60}?)"?\s*</) || [])[1];
        const fromName = linkedin ? '' : (from.match(/^\s*"?([^"<@]{2,60}?)"?\s*</) || [])[1];
        c.msgs.push({
          id: msg.getId(),
          date: isoZ_(msg.getDate()),
          from: linkedin ? 'linkedin' : 'denunciante',
          subject: redact_(subject, [toName, fromName]).slice(0, 200),
          auto: linkedin && (digest_(body) ? !digest_(body).replies.length : RE_AUTO.test(body)),
          text: redact_(body, [toName, fromName]),
        });
      });
    });
    if (threads.length < 100) break;
  }
  Object.keys(cases).forEach((k) => {
    const seen = {};
    cases[k].msgs = cases[k].msgs.filter((m) => !seen[m.id] && (seen[m.id] = true))
      .sort((a, b) => (a.date < b.date ? -1 : 1));
  });
  return cases;
}

// ---------------------------- GitHub (un commit) ---------------------------

function readFile_(path, branch) {
  const r = gh_('get', '/contents/' + path + '?ref=' + encodeURIComponent(branch));
  if (r.code === 404) return null;
  if (r.code !== 200) throw new Error('GitHub GET ' + path + ' ' + r.code + ': ' + JSON.stringify(r.json));
  return Utilities.newBlob(Utilities.base64Decode(r.json.content)).getDataAsString('UTF-8');
}

/** Escribe varios archivos en un único commit (API de Git Data). */
function commitFiles_(branch, files, message) {
  const ref = gh_('get', '/git/ref/heads/' + encodeURIComponent(branch));
  if (ref.code !== 200) throw new Error('GitHub ref ' + ref.code + ': ' + JSON.stringify(ref.json));
  const parent = ref.json.object.sha;
  const base = gh_('get', '/git/commits/' + parent);
  if (base.code !== 200) throw new Error('GitHub commit ' + base.code);
  const tree = gh_('post', '/git/trees', {
    base_tree: base.json.tree.sha,
    // Texto: content. Binario ({ base64 }): primero se crea el blob.
    tree: Object.keys(files).map((path) => {
      const f = files[path];
      if (typeof f === 'string') return { path: path, mode: '100644', type: 'blob', content: f };
      const blob = gh_('post', '/git/blobs', { content: f.base64, encoding: 'base64' });
      if (blob.code !== 201) throw new Error('GitHub blob ' + blob.code + ': ' + JSON.stringify(blob.json));
      return { path: path, mode: '100644', type: 'blob', sha: blob.json.sha };
    }),
  });
  if (tree.code !== 201) throw new Error('GitHub tree ' + tree.code + ': ' + JSON.stringify(tree.json));
  const commit = gh_('post', '/git/commits', { message: message, tree: tree.json.sha, parents: [parent] });
  if (commit.code !== 201) throw new Error('GitHub commit ' + commit.code + ': ' + JSON.stringify(commit.json));
  const upd = gh_('patch', '/git/refs/heads/' + encodeURIComponent(branch), { sha: commit.json.sha });
  if (upd.code !== 200) throw new Error('GitHub ref update ' + upd.code + ': ' + JSON.stringify(upd.json));
}

// ------------------------------ importación --------------------------------

function importLinkedInMail() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const props = PropertiesService.getScriptProperties();
    const full = !props.getProperty(BACKFILL_PROP);
    const scanStart = new Date();
    const last = Date.parse(props.getProperty(SCAN_PROP) || '') || (scanStart.getTime() - 3 * 86400000);
    const after = Math.floor((last - SCAN_MARGIN_MS) / 1000);
    // Si Gmail falla (p. ej. cuota diaria agotada), se sigue igualmente para completar los datos
    // de las ofertas, que no dependen de Gmail; la próxima ejecución vuelve a leer desde el mismo punto.
    let found = {};
    let mailOk = true;
    try {
      found = readCases_(full ? FULL_QUERY : MAIL_QUERY + ' after:' + after);
    } catch (err) {
      mailOk = false;
      console.warn('Gmail no disponible: ' + err.message);
    }

    const branch = prop_('GITHUB_BRANCH');
    const before = readFile_(DATA_PATH, branch);
    const data = before ? JSON.parse(before) : { jobs: [] };
    const jobs = {};
    (data.jobs || []).forEach((j) => { jobs[j.id] = j; });
    // Caso -> oferta, para respuestas de LinkedIn en conversaciones ya conocidas.
    const caseJob = {};
    Object.keys(jobs).forEach((id) => (jobs[id].reports || []).forEach((r) => { caseJob[r.case] = r.main || id; }));

    const files = {};
    let newReports = 0;
    let reclassed = false;
    let updatedCases = 0;
    const newJobs = [];
    Object.keys(found).forEach((caseNo) => {
      const c = found[caseNo];
      const jobId = c.job || caseJob[caseNo];
      if (!jobId) return; // conversación sin oferta (no es una denuncia de empleo)
      if (c.job && c.country && !COUNTRY.test(c.country)) return;
      // Sin confirmación de LinkedIn (salvo que el caso ya se conozca: la confirmación estará en otro hilo).
      if (!c.msgs.some((m) => m.from === 'linkedin') && !caseJob[caseNo]) return;
      const first = reportedDate_(c.msgs);
      const getJob = (id) => {
        if (!jobs[id]) {
          jobs[id] = {
            id: id, url: 'https://www.linkedin.com/jobs/view/' + id + '/',
            title: '', company: '', location: '', sector: '', first: first, last: first, count: 0, cases: [],
          };
          newJobs.push(jobs[id]);
        }
        return jobs[id];
      };
      const addCase = (job) => {
        const key = hash_(caseNo);
        job.cases = job.cases || [];
        const isNew = job.cases.indexOf(key) === -1;
        if (isNew) {
          job.cases.push(key);
          if (first < job.first) job.first = first;
          if (first > job.last) job.last = first;
        }
        job.count = job.cases.length;
        return isNew;
      };
      const setReport = (job, r) => {
        job.reports = (job.reports || []).filter((x) => x.case !== caseNo);
        job.reports.push(r);
        job.reports.sort((a, b) => (a.reported < b.reported ? -1 : 1));
      };
      const j = getJob(jobId);
      let filled = false;
      ['title', 'company', 'location', 'sector'].forEach((f) => {
        if (c.info[f] && !j[f]) { j[f] = c.info[f]; filled = true; }
      });
      if (filled && j.title && j.company) { delete j.info_tries; delete j.info_next; delete j.info_err; }

      if (addCase(j)) newReports++;

      // Solo se leen las conversaciones con correos nuevos, y LinkedIn manda cada respuesta en un
      // hilo aparte: si el caso ya existía, se suman los mensajes ya publicados. Si no, un correo
      // posterior borraría la decisión. Solo se omite si lo leído es justo lo ya publicado.
      const prevRep = (j.reports || []).find((r) => r.case === caseNo);
      const same = prevRep && prevRep.messages === c.msgs.length &&
        prevRep.last_message === c.msgs[c.msgs.length - 1].date;
      if (prevRep && !same && (!full || prevRep.messages > c.msgs.length)) {
        const prevFile = readFile_(CASES_DIR + caseNo + '.json', branch);
        if (prevFile) {
          const seen = {};
          c.msgs.forEach((m) => { seen[m.date + '|' + m.from] = true; });
          (JSON.parse(prevFile).messages || []).forEach((m) => {
            if (!seen[m.date + '|' + m.from]) { seen[m.date + '|' + m.from] = true; c.msgs.push(m); }
          });
          c.msgs.sort((a, b) => (a.date < b.date ? -1 : 1));
        }
      }
      const st = classify_(c.msgs);
      const rep = {
        case: caseNo,
        reported: reportedDate_(c.msgs),
        status: st.status,
        decision: st.decision,
        decided: st.decided,
        appeal: st.appeal,
        appeal_result: st.appeal_result,
        messages: c.msgs.length,
        last_message: c.msgs[c.msgs.length - 1].date,
      };
      const oldRep = (j.reports || []).find((r) => r.case === caseNo);
      setReport(j, rep);

      const corr = {
        case: caseNo,
        job: { id: jobId, url: j.url, title: j.title, company: j.company },
        reported: rep.reported, status: rep.status, decision: rep.decision, decided: rep.decided,
        appeal: rep.appeal, appeal_result: rep.appeal_result,
        messages: c.msgs.map((m) => ({ date: m.date, from: m.from, auto: m.auto, subject: m.subject, text: m.text })),
      };
      const sig = hash_(JSON.stringify(corr.messages) + rep.status + rep.decision);
      rep.sig = sig;
      let changed = !oldRep || oldRep.sig !== sig || JSON.stringify(oldRep) !== JSON.stringify(rep);
      if (changed) files[CASES_DIR + caseNo + '.json'] = JSON.stringify(corr, null, 1) + '\n';

      // Las demás ofertas de la misma denuncia llevan el mismo estado; `main` es la principal.
      // Las ya conocidas se actualizan aunque el correo nuevo no repita los enlaces.
      const extra = (c.extra || []).slice();
      Object.keys(jobs).forEach((id) => {
        if (extra.indexOf(id) === -1 && (jobs[id].reports || []).some((r) => r.case === caseNo && r.main)) extra.push(id);
      });
      extra.filter((id) => id !== jobId).forEach((id) => {
        const x = getJob(id);
        const old = (x.reports || []).find((r) => r.case === caseNo);
        const xr = Object.assign({}, rep, { main: jobId });
        addCase(x);
        setReport(x, xr);
        if (JSON.stringify(old) !== JSON.stringify(xr)) changed = true;
      });
      if (changed) updatedCases++;
    });

    // Una vez: vuelve a clasificar los casos ya publicados con las reglas actuales (p. ej. correos
    // «We reviewed the reported content and removed it» que antes quedaban como «recibida»).
    if (!props.getProperty(RECLASS_PROP)) {
      Object.keys(jobs).forEach((id) => {
        const j = jobs[id];
        (j.reports || []).forEach((rep) => {
          if (files[CASES_DIR + rep.case + '.json']) return; // ya actualizado arriba
          const raw = readFile_(CASES_DIR + rep.case + '.json', branch);
          if (!raw) return;
          const corr = JSON.parse(raw);
          const msgs = corr.messages || [];
          if (!msgs.length) return;
          msgs.forEach((m) => { if (m.from === 'linkedin') m.auto = replyText_(m).auto; });
          const st = classify_(msgs);
          const reported = reportedDate_(msgs);
          const before = JSON.stringify(corr);
          Object.assign(corr, { reported: reported }, st);
          Object.assign(rep, { reported: reported }, st);
          rep.sig = hash_(JSON.stringify(msgs.map((m) => ({ date: m.date, from: m.from, auto: m.auto, subject: m.subject, text: m.text }))) + rep.status + rep.decision);
          if (JSON.stringify(corr) !== before) {
            files[CASES_DIR + rep.case + '.json'] = JSON.stringify(corr, null, 1) + '\n';
            updatedCases++;
          }
        });
        if (j.reports && j.reports.length) {
          j.reports.sort((a, b) => (a.reported < b.reported ? -1 : 1));
          if (j.reports[0].reported < j.first) j.first = j.reports[0].reported;
          if (j.reports.length === j.count) j.last = j.reports[j.reports.length - 1].reported;
        }
      });
      reclassed = true;
    }

    // Datos de la oferta: nuevas y, poco a poco, las antiguas sin datos cuyo próximo intento
    // ya toca (5 por ejecución, para no saturar LinkedIn).
    let enriched = 0;
    Object.keys(jobs).map((k) => jobs[k])
      .filter((j) => needsInfo_(j))
      .sort((a, b) => newJobs.indexOf(b) - newJobs.indexOf(a))
      .slice(0, Math.min(20, Math.max(5, newJobs.length)))
      .forEach((j) => { if (enrich_(j)) enriched++; });

    // ¿Siguen publicadas en LinkedIn?
    // Copias enviadas por el userscript cuya denuncia ya está confirmada (antes de checkLive_,
    // que archiva la versión de LinkedIn solo si no hay otra).
    const arch = { files: files, n: 0, pay: 0, branch: branch };
    try {
      publishPendingArchives_(jobs, arch, branch);
    } catch (err) {
      console.warn('Archivo (copias del userscript): ' + err.message);
    }
    try {
      backfillShotFiles_(jobs, arch, branch);
    } catch (err) {
      console.warn('Archivo (capturas antiguas): ' + err.message);
    }

    let liveChanged = 0;
    try {
      liveChanged = checkLive_(Object.keys(jobs).map((k) => jobs[k]), props, arch);
    } catch (err) {
      console.warn('Comprobación de ofertas publicadas: ' + err.message);
    }

    if (newReports || enriched || updatedCases || liveChanged || arch.n || arch.pay) {
      const out = Object.keys(jobs).map((k) => jobs[k]).sort((a, b) => (a.last < b.last ? 1 : -1));
      files[DATA_PATH] = JSON.stringify({ updated: isoZ_(new Date()), total: out.length, jobs: out }, null, 1) + '\n';
      const parts = [];
      if (newReports) parts.push('add ' + newReports + ' report(s), ' + newJobs.length + ' new job(s)');
      if (updatedCases) parts.push('update ' + updatedCases + ' case(s)');
      if (enriched) parts.push('job details for ' + enriched + ' job(s)');
      if (liveChanged) parts.push('LinkedIn availability for ' + liveChanged + ' job(s)');
      if (arch.n) parts.push('archive ' + arch.n + ' job ad(s)');
      if (arch.pay) parts.push('pay added to ' + arch.pay + ' job ad(s) after the report');
      const msg = parts.join('; ');
      commitFiles_(branch, files, msg.charAt(0).toUpperCase() + msg.slice(1));
    }
    if (reclassed) props.setProperty(RECLASS_PROP, isoZ_(new Date()));
    if (mailOk) {
      if (full) props.setProperty(BACKFILL_PROP, isoZ_(new Date()));
      props.setProperty(SCAN_PROP, isoZ_(scanStart));
    }
    console.log(Object.keys(found).length + ' casos leídos, ' + newReports + ' denuncias nuevas, ' +
      newJobs.length + ' ofertas nuevas, ' + updatedCases + ' casos actualizados, ' + enriched + ' ofertas completadas, ' +
      liveChanged + ' cambios de publicación, ' + arch.n + ' ofertas archivadas, ' + arch.pay + ' con el salario añadido después.');
  } finally {
    lock.releaseLock();
  }
}

/** Ejecútalo una vez a mano: crea el disparador cada 15 minutos y hace la primera importación. */
function setup() {
  ScriptApp.getProjectTriggers()
    .filter((t) => t.getHandlerFunction() === 'importLinkedInMail')
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('importLinkedInMail').timeBased().everyMinutes(15).create();
  importLinkedInMail();
}

/* ---------- Contador de «¡Me uno!» ----------
 * La web envía {id, ev:'join'} cuando alguien pulsa «¡Me uno!» en la bienvenida. id es un
 * identificador aleatorio que genera el navegador (sin IP, nombre ni cookies de terceros).
 * Se guarda una fila por clic en una hoja de cálculo de esta cuenta; doGet devuelve solo el
 * número de personas distintas que se han unido, que la web muestra junto al botón.
 */
const JOIN_SHEET_PROP = 'STATS_SHEET';

function joinSheet_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(JOIN_SHEET_PROP);
  if (id) {
    try { return SpreadsheetApp.openById(id).getSheets()[0]; } catch (e) { /* borrada: se crea otra */ }
  }
  const ss = SpreadsheetApp.create('Salario Claro – ¡Me uno!');
  const sh = ss.getSheets()[0];
  sh.appendRow(['fecha', 'id']);
  sh.setFrozenRows(1);
  props.setProperty(JOIN_SHEET_PROP, ss.getId());
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function joinCount_() {
  const rows = joinSheet_().getDataRange().getValues().slice(1);
  const ids = {};
  rows.forEach((r) => { if (r[1]) ids[String(r[1])] = true; });
  return Object.keys(ids).length;
}

/** Recibe un clic en «¡Me uno!» (navigator.sendBeacon, texto JSON) o una copia de oferta del userscript (ev:'archive'). */
function doPost(e) {
  let data = {};
  try { data = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { data = {}; }
  if (data.ev === 'archive') return archiveReceive_(data);
  const id = String(data.id || '');
  if (!/^[a-f0-9]{32}$/.test(id) || data.ev !== 'join') return json_({ ok: false });
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return json_({ ok: false });
  try {
    joinSheet_().appendRow([new Date(), id]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/**
 * Ejecútalo una vez a mano en el editor después de añadir el contador: pide el permiso de
 * Hojas de cálculo (la app web usa los permisos de quien la despliega) y crea la hoja.
 */
function setupMeUno() {
  const sh = joinSheet_();
  Logger.log('Hoja lista: ' + sh.getParent().getUrl() + ' · personas unidas: ' + joinCount_());
}

/** Número de personas que se han unido (público). */
function doGet() {
  return json_({ joins: joinCount_() });
}
