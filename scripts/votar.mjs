// Votación automática de las ofertas nuevas a partir de su copia en data/archivo/<id>.json.
// Solo vota cuando el texto no deja dudas: 👍 si no hay rastro de ningún importe y 👎 si el
// salario aparece de forma explícita o la oferta está en otro país. El resto se queda sin voto, con la etiqueta «revisar».
// Lo ejecuta .github/workflows/votos.yml con la cuenta github-actions[bot].
import { existsSync, readFileSync } from 'node:fs';

const REVIEW = 'revisar';
const BOT = 'github-actions[bot]';
const ARCHIVE_WAIT_MS = 24 * 3600000; // la copia puede llegar unas horas después que la denuncia
const MAX_VOTES = 40; // por ejecución, para no chocar con los límites de GitHub

const CUR = '(?:€|\\$|£|\\bus\\$|\\b(?:eur|euros?|usd|gbp|chf|d[oó]lares|dollars|pounds|libras)\\b)';
const NUM = '\\d{1,3}(?:[.,\\s]\\d{3})+(?:[.,]\\d{1,2})?|\\d+(?:[.,]\\d+)?';
const AMOUNT = `(?:${CUR}\\s?(?:${NUM})(?:\\s?k\\b)?|(?:${NUM})\\s?(?:k\\s?)?${CUR}|\\b\\d{2,3}(?:[.,]\\d)?\\s?k\\b)`;
const PAY = '(?:salari\\w*|sueldo|sou\\b|retribuci[oó]n?\\w*|retributiv\\w*|remunera\\w*|salary|compensation|\\bpay\\b|\\bsba\\b|\\bwages?\\b)';

// Facturación, inversión recibida…: «€40 billion», «$30M», «10 millones de euros».
const BIG = new RegExp(`(?:${CUR}\\s?)?(?:${NUM})\\+?\\s?(?:millones|mil millones|millions?|billions?|bn|mm?|b)\\b\\+?(?:\\s(?:de\\s)?${CUR})?`, 'gi');
const FIELD = new RegExp(`${AMOUNT}\\s?/\\s?(?:año|mes|hora|yr|year|month|mo|hr|hour)`, 'i');
const ANY_MONEY = new RegExp(`${CUR}|\\b\\d{2,3}(?:[.,]\\d)?\\s?k\\b`, 'i');
// Cifra cerca de una palabra de sueldo aunque no lleve moneda: «Salario: 30.000 brutos».
const PAY_NUMBER = new RegExp(`${PAY}[^\\n]{0,80}?\\d{2}|\\d{2}[.,\\s]?\\d{3}[^\\n]{0,30}(?:brut|gross|anual|annual|b/a|${PAY})`, 'i');
const STATED = new RegExp(`${PAY}[^\\n]{0,60}?(${AMOUNT})|(${AMOUNT})[^\\n]{0,15}\\b(?:brut[oa]s?|gross|b/a)`, 'gi');
// Importes que no son el sueldo del puesto, o que solo valen para otro país.
const NOT_PAY = /formaci|training|learning|budget|presupuesto|b[oó]nus|referral|recomend|comida|meal|gimnasio|gym|transport|ticket|cheque|seguro|insurance|equipment|home office|flexible|stipend|ayuda/i;
const ABROAD = /\b(?:franc\w+|german\w*|alemania|poland|polonia|portugal|ital\w+|netherlands|ireland|irlanda|uk|united kingdom|reino unido|united states|usa?|estados unidos|canada|m[eé]xico|india|romania)\b/i;
const CUT_OFF = /(?:…|\.\.\.)\s*(?:ver )?(?:m[aá]s|more)\s*$/i;

// LinkedIn añade el país a las ubicaciones de fuera: «Reading, Inglaterra, Reino Unido».
const SPAIN = /(?:^|,\s*)(?:españa|spain)$/i;
const OTHER_COUNTRY = /(?:^|,\s*)(?:reino unido|united kingdom|irlanda|ireland|francia|france|alemania|germany|portugal|italia|italy|andorra|suiza|switzerland|austria|b[eé]lgica|belgium|pa[ií]ses bajos|netherlands|luxemburgo|luxembourg|polonia|poland|chequia|rep[uú]blica checa|czechia|rumania|rumanía|romania|bulgaria|grecia|greece|hungr[ií]a|hungary|suecia|sweden|noruega|norway|dinamarca|denmark|finlandia|finland|estados unidos|united states|canad[aá]|m[eé]xico|colombia|argentina|chile|per[uú]|brasil|brazil|india|marruecos|morocco)$/i;

/** 'es' | 'fuera' | 'duda'. Una ciudad sin país es de España: así la muestra LinkedIn aquí. */
function country(location) {
  const l = String(location || '').trim();
  if (SPAIN.test(l)) return 'es';
  if (OTHER_COUNTRY.test(l)) return 'fuera';
  if (!l || l.includes(',') || /europ|emea|latam|worldwide|mundo/i.test(l)) return 'duda';
  return 'es';
}

/** Importe anual, mensual u horario creíble como sueldo (y no, por ejemplo, «11 EUR»). */
function plausible(amount) {
  const m = amount.match(new RegExp(NUM));
  if (!m) return false;
  let n = Number(m[0].replace(/[.,]\d{1,2}$/, '').replace(/[.,\s]/g, ''));
  if (/\d\s?k\b/i.test(amount)) n *= 1000;
  return n >= 12000 && n <= 400000;
}

/** Decide el voto de una copia: { voto: '+1' | '-1' | null, motivo }. */
export function juzgar(a) {
  const duda = (motivo) => ({ voto: null, motivo });
  const where = country(a.location);
  if (where === 'fuera') return { voto: '-1', motivo: 'Ubicación fuera de España: ' + a.location };
  const salary = String(a.salary || '').trim();
  // En las copias del userscript el campo puede venir de la tarjeta de otra oferta de la página:
  // no basta para votar 👎.
  const fromReporter = a.source === 'denunciante';
  if (!fromReporter && FIELD.test(salary)) return { voto: '-1', motivo: 'Campo de salario: ' + salary.replace(/\s+/g, ' ').slice(0, 120) };
  if (salary && !fromReporter) return duda('El campo de salario tiene un texto que no se entiende');

  const text = String(a.description || '').replace(/\u00a0/g, ' ');
  if (text.length < 400) return duda('Texto demasiado corto');
  if (CUT_OFF.test(text)) return duda('El texto parece cortado');

  for (const m of text.matchAll(STATED)) {
    const around = text.slice(Math.max(0, m.index - 150), m.index + m[0].length + 150);
    if (plausible(m[1] || m[2]) && !NOT_PAY.test(m[0]) && !ABROAD.test(around)) {
      return { voto: '-1', motivo: 'El texto dice: ' + m[0].replace(/\s+/g, ' ').slice(0, 160) };
    }
  }
  if (salary) return duda('Campo de salario sin confirmar: ' + salary.replace(/\s+/g, ' ').slice(0, 120));
  const rest = text.replace(BIG, ' ');
  const hit = rest.match(ANY_MONEY) || rest.match(PAY_NUMBER);
  if (hit) {
    return duda('Posible importe: ' + rest.slice(Math.max(0, hit.index - 60), hit.index + hit[0].length + 60).replace(/\s+/g, ' ').trim());
  }
  if (where === 'duda') return duda('Ubicación sin confirmar en España: ' + (a.location || 'vacía'));
  return { voto: '+1', motivo: 'Ningún importe en el texto' };
}

/**
 * Vota en los issues sin ningún 👍/👎 y etiqueta los dudosos. «nuevos» son los números de los
 * issues recién abiertos: la lista de GitHub tarda un poco en incluirlos.
 */
export async function votar({ github, context, core, nuevos = [] }) {
  const { owner, repo } = context.repo;
  try {
    await github.rest.issues.createLabel({ owner, repo, name: REVIEW, color: 'fbca04',
      description: 'La votación automática no está segura: falta el voto de una persona' });
  } catch (e) { if (e.status !== 422) throw e; } // 422 = ya existe

  const issues = await github.paginate(github.rest.issues.listForRepo,
    { owner, repo, labels: 'votos', state: 'all', per_page: 100 });
  for (const n of nuevos) {
    if (issues.some((is) => is.number === n)) continue;
    issues.push((await github.rest.issues.get({ owner, repo, issue_number: n })).data);
  }
  // La ubicación puede completarse en la lista después de guardar la copia.
  const places = Object.fromEntries(JSON.parse(readFileSync('data/denunciadas.json', 'utf8')).jobs.map((j) => [j.id, j.location]));
  const rows = [];
  let votes = 0;
  for (const is of issues) {
    const m = String(is.body || '').match(/<!-- job:(\d{6,20}) -->/);
    if (!m || !is.user || is.user.login !== BOT) continue;
    const labelled = is.labels.some((l) => l.name === REVIEW);
    const unlabel = () => github.rest.issues.removeLabel({ owner, repo, issue_number: is.number, name: REVIEW });
    let r = null;
    const file = `data/archivo/${m[1]}.json`;
    if (existsSync(file)) {
      const a = JSON.parse(readFileSync(file, 'utf8'));
      r = juzgar({ ...a, location: places[m[1]] || a.location });
    }
    let total = is.reactions['+1'] + is.reactions['-1'];
    // Un 👎 propio que ya no se sostiene (regla o copia corregidas) se retira y se vuelve a decidir.
    if (total === 1 && is.reactions['-1'] === 1 && r && r.voto !== '-1') {
      const { data } = await github.rest.reactions.listForIssue({ owner, repo, issue_number: is.number, content: '-1' });
      const own = data.find((x) => x.user && x.user.login === BOT);
      if (own) {
        await github.rest.reactions.deleteForIssue({ owner, repo, issue_number: is.number, reaction_id: own.id });
        total = 0;
      }
    }
    if (total > 0) { // ya hay votos: no se toca
      if (labelled) await unlabel();
      continue;
    }
    if (!r) {
      if (Date.now() - Date.parse(is.created_at) < ARCHIVE_WAIT_MS) continue;
      r = { voto: null, motivo: 'No hay copia del texto' };
    }

    if (r.voto) {
      if (votes >= MAX_VOTES) { core.info('Límite alcanzado; el resto en la próxima ejecución.'); break; }
      await github.rest.reactions.createForIssue({ owner, repo, issue_number: is.number, content: r.voto });
      votes++;
      if (labelled) await unlabel();
    } else if (!labelled) {
      await github.rest.issues.addLabels({ owner, repo, issue_number: is.number, labels: [REVIEW] });
    }
    rows.push([`#${is.number}`, { '+1': '👍', '-1': '👎' }[r.voto] || 'revisar', r.motivo]);
    core.info(rows.at(-1).join(' · '));
  }
  if (rows.length) {
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    await core.summary.addHeading('Votación automática', 3)
      .addTable([['Oferta', 'Voto', 'Motivo'].map((data) => ({ data, header: true })), ...rows.map((r) => r.map(esc))]).write();
  }
}
