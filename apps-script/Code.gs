/**
 * Publica automáticamente las denuncias confirmadas por LinkedIn (Google Apps Script).
 *
 * Cada 15 minutos lee en Gmail los correos "Report Illegal Content [Case: …]" o
 * "[Incidente: …]" (en inglés o en español) de
 * @cs.linkedin.com, saca el enlace de la oferta y el número de caso, y actualiza
 * data/denunciadas.json en GitHub.
 * La pestaña «Ofertas denunciadas» de index.html lee ese archivo.
 *
 * Propiedades del script (Configuración del proyecto → Propiedades del script):
 *   GITHUB_TOKEN   token fine-grained con "Contents: Read and write" solo en este repo
 *   GITHUB_REPO    p. ej. developingprogress/salarios-es
 *   GITHUB_BRANCH  la rama que publica GitHub Pages
 *
 * Instalación: apps-script/README.md.
 */
const DATA_PATH = 'data/denunciadas.json';
const MAIL_QUERY = 'from:cs.linkedin.com subject:"Report Illegal Content" -label:salarios-importado-v2';
// v2: la versión anterior no entendía los correos en español y los marcaba igualmente.
// Con la etiqueta nueva se vuelven a leer todos; los casos ya contados no se duplican.
const DONE_LABEL = 'salarios-importado-v2';
const COUNTRY = /^(spain|españa|espana)\b/;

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
  return { id: job[1], country: c ? c[1].trim().toLowerCase() : '', caseNo: cs ? cs[1] : '', info: parseInfo_(body) };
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

function importLinkedInMail() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const threads = GmailApp.search(MAIL_QUERY, 0, 100);

    const branch = prop_('GITHUB_BRANCH');
    const cur = gh_('get', '/contents/' + DATA_PATH + '?ref=' + encodeURIComponent(branch));
    let data = { jobs: [] };
    let sha;
    if (cur.code === 200) {
      sha = cur.json.sha;
      data = JSON.parse(Utilities.newBlob(Utilities.base64Decode(cur.json.content)).getDataAsString('UTF-8'));
    } else if (cur.code !== 404) {
      throw new Error('GitHub GET ' + cur.code + ': ' + JSON.stringify(cur.json));
    }
    const jobs = {};
    (data.jobs || []).forEach((j) => { jobs[j.id] = j; });

    let newReports = 0;
    const newJobs = [];
    threads.forEach((th) => th.getMessages().forEach((msg) => {
      if (!/@cs\.linkedin\.com>?$/i.test(msg.getFrom().trim())) return;
      const p = parseMail_(msg.getSubject(), msg.getPlainBody() || '');
      if (!p || (p.country && !COUNTRY.test(p.country))) return;
      const when = isoZ_(msg.getDate());
      let j = jobs[p.id];
      if (!j) {
        j = jobs[p.id] = {
          id: p.id, url: 'https://www.linkedin.com/jobs/view/' + p.id + '/',
          title: '', company: '', location: '', sector: '', first: when, last: when, count: 0, cases: [],
        };
        newJobs.push(j);
      }
      // Datos del correo (userscript 2.3.0+): rellenan lo que falte sin preguntar a LinkedIn.
      let filled = false;
      ['title', 'company', 'location', 'sector'].forEach((f) => {
        if (p.info[f] && !j[f]) { j[f] = p.info[f]; filled = true; }
      });
      if (filled && j.title && j.company) { delete j.info_tries; delete j.info_next; delete j.info_err; }
      const key = hash_(p.caseNo || ('no-case-' + when));
      if (j.cases.indexOf(key) !== -1) return;
      j.cases.push(key);
      j.count = j.cases.length;
      if (when < j.first) j.first = when;
      if (when > j.last) j.last = when;
      newReports++;
    }));

    // Datos de la oferta: nuevas y, poco a poco, las antiguas sin datos cuyo próximo intento
    // ya toca (5 por ejecución, para no saturar LinkedIn).
    let enriched = 0;
    Object.keys(jobs).map((k) => jobs[k])
      .filter((j) => needsInfo_(j))
      .sort((a, b) => newJobs.indexOf(b) - newJobs.indexOf(a))
      .slice(0, Math.max(5, newJobs.length))
      .forEach((j) => { if (enrich_(j)) enriched++; });

    if (newReports || enriched) {
      const out = Object.keys(jobs).map((k) => jobs[k]).sort((a, b) => (a.last < b.last ? 1 : -1));
      const text = JSON.stringify({ updated: isoZ_(new Date()), total: out.length, jobs: out }, null, 1) + '\n';
      const put = gh_('put', '/contents/' + DATA_PATH, {
        message: newReports
          ? 'Add ' + newReports + ' LinkedIn report(s), ' + newJobs.length + ' new job(s)'
          : 'Update job details for ' + enriched + ' job(s)',
        content: Utilities.base64Encode(text, Utilities.Charset.UTF_8),
        branch: branch,
        sha: sha,
      });
      if (put.code !== 200 && put.code !== 201) {
        throw new Error('GitHub PUT ' + put.code + ': ' + JSON.stringify(put.json));
      }
    }
    // Solo se marcan como importados cuando GitHub ya tiene los datos.
    const label = GmailApp.getUserLabelByName(DONE_LABEL) || GmailApp.createLabel(DONE_LABEL);
    threads.forEach((th) => th.addLabel(label));
    console.log(threads.length + ' correos, ' + newReports + ' denuncias nuevas, ' + newJobs.length + ' ofertas nuevas.');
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
