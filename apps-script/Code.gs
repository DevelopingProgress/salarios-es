/**
 * Publica automáticamente las denuncias confirmadas por LinkedIn (Google Apps Script).
 *
 * Cada 15 minutos lee en Gmail los correos "Report Illegal Content [Case: …]" de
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
const MAIL_QUERY = 'from:cs.linkedin.com subject:"Report Illegal Content" -label:salarios-importado';
const DONE_LABEL = 'salarios-importado';
const COUNTRY = 'spain';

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
  const m = body.match(/URL of the content:\s*(\S+)/i);
  const job = m && m[1].match(/^https:\/\/(?:[a-z]{2,3}\.|www\.)?linkedin\.com\/jobs\/view\/(\d{6,20})\/?/);
  if (!job) return null;
  const c = body.match(/Where is this illegal\?*:\s*([^\n]+)/i);
  const cs = String(subject).match(/Case:\s*([\d-]+)/i);
  return { id: job[1], country: c ? c[1].trim().toLowerCase() : '', caseNo: cs ? cs[1] : '', info: parseInfo_(body) };
}

/**
 * Datos que el userscript añade al final del mensaje:
 * "[Datos de la oferta] Puesto: … | Empresa: … | Ubicación: … | Sector: …"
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

function importLinkedInMail() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const threads = GmailApp.search(MAIL_QUERY, 0, 100);
    if (!threads.length) return;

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
      if (!p || (p.country && p.country !== COUNTRY)) return;
      const when = isoZ_(msg.getDate());
      let j = jobs[p.id];
      if (!j) {
        j = jobs[p.id] = {
          id: p.id, url: 'https://www.linkedin.com/jobs/view/' + p.id + '/',
          title: '', company: '', location: '', sector: '', first: when, last: when, count: 0, cases: [],
        };
        newJobs.push(j);
      }
      ['title', 'company', 'location', 'sector'].forEach((f) => {
        if (p.info[f] && (!j[f] || when >= j.last)) j[f] = p.info[f];
      });
      const key = hash_(p.caseNo || ('no-case-' + when));
      if (j.cases.indexOf(key) !== -1) return;
      j.cases.push(key);
      j.count = j.cases.length;
      if (when < j.first) j.first = when;
      if (when > j.last) j.last = when;
      newReports++;
    }));

    if (newReports) {
      const out = Object.keys(jobs).map((k) => jobs[k]).sort((a, b) => (a.last < b.last ? 1 : -1));
      const text = JSON.stringify({ updated: isoZ_(new Date()), total: out.length, jobs: out }, null, 1) + '\n';
      const put = gh_('put', '/contents/' + DATA_PATH, {
        message: 'Add ' + newReports + ' LinkedIn report(s), ' + newJobs.length + ' new job(s)',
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
