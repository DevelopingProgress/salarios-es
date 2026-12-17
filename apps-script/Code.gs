/**
 * Registro público de ofertas denunciadas (Google Apps Script).
 *
 * doPost: el userscript envía {url, title, company} cuando pulsas "Enviar denuncia".
 *         Solo se aceptan ofertas de linkedin.com/jobs; cada oferta se guarda una vez
 *         (por su id) y se cuenta cuántas veces se ha denunciado.
 * doGet:  devuelve la lista en JSON para la página denunciadas.html.
 *
 * No se guarda nada sobre quien denuncia (ni IP, ni correo, ni cuenta).
 * Instalación: ver apps-script/README.md.
 */
const SHEET_NAME = 'denuncias';
const HEADERS = ['job_id', 'url', 'title', 'company', 'first_reported', 'last_reported', 'count'];
const MAX_TEXT = 200;
const MAX_NEW_PER_HOUR = 300; // freno simple contra spam

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(HEADERS);
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function clean_(s) {
  return String(s || '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
}

function jobIdFrom_(url) {
  const m = String(url || '').match(/^https:\/\/(?:[a-z]{2,3}\.|www\.)?linkedin\.com\/jobs\/view\/(\d{6,20})\/?$/);
  return m ? m[1] : null;
}

function doPost(e) {
  let data;
  try {
    data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return json_({ ok: false, error: 'json' });
  }
  const id = jobIdFrom_(data.url);
  if (!id) return json_({ ok: false, error: 'url' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_();
    const now = new Date().toISOString();
    const rows = sh.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][0]) === id) {
        sh.getRange(i + 1, 6, 1, 2).setValues([["'" + now, Number(rows[i][6] || 1) + 1]]);
        return json_({ ok: true, id: id, duplicate: true });
      }
    }
    const props = PropertiesService.getScriptProperties();
    const hour = now.slice(0, 13);
    const key = 'new_' + hour;
    const n = Number(props.getProperty(key) || 0);
    if (n >= MAX_NEW_PER_HOUR) return json_({ ok: false, error: 'rate' });
    props.setProperty(key, String(n + 1));

    sh.appendRow([
      "'" + id,
      'https://www.linkedin.com/jobs/view/' + id + '/',
      clean_(data.title),
      clean_(data.company),
      "'" + now,
      "'" + now,
      1,
    ]);
    return json_({ ok: true, id: id });
  } finally {
    lock.releaseLock();
  }
}

function iso_(v) {
  return v instanceof Date ? v.toISOString() : String(v || '');
}

function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const jobs = rows
    .filter((r) => r[0])
    .map((r) => ({
      id: String(r[0]),
      url: String(r[1]),
      title: String(r[2] || ''),
      company: String(r[3] || ''),
      first: iso_(r[4]),
      last: iso_(r[5]),
      count: Number(r[6] || 1),
    }))
    .sort((a, b) => (a.last < b.last ? 1 : -1));
  return json_({ updated: new Date().toISOString(), total: jobs.length, jobs: jobs });
}
