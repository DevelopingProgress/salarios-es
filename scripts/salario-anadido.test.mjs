// Prueba apps-script/Code.gs (checkLive_ y checkPayAdded_) con LinkedIn y GitHub simulados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
const relleno = 'Buscamos una persona con ganas de aprender y trabajar en equipo.';
const HOUR = 3600000;

function entorno() {
  const e = { now: Date.parse('2027-01-01T00:00:00Z'), props: {}, repo: {}, web: {} };
  class Reloj extends Date {
    constructor(...a) { if (a.length) super(...a); else super(e.now); }
    static now() { return e.now; }
  }
  const c = vm.createContext({ console: { log() {}, warn() {} }, Date: Reloj });
  vm.runInContext(code, c);
  c.UrlFetchApp = { fetch: (url) => {
    const w = e.web[url.split('/').pop()];
    return { getResponseCode: () => (w ? 200 : 404), getContentText: () => w };
  } };
  c.readFile_ = (path) => e.repo[path] || null;
  const props = {
    getProperty: (k) => e.props[k] ?? null,
    setProperty: (k, v) => { assert.ok(v.length < 9000); e.props[k] = v; },
    deleteProperty: (k) => { delete e.props[k]; },
  };
  e.run = (jobs) => {
    const arch = { files: {}, n: 0, pay: 0, branch: 'main' };
    c.args = [jobs, props, arch];
    vm.runInContext('checkLive_(...args)', c);
    Object.assign(e.repo, arch.files);
    return arch;
  };
  return e;
}

const pagina = (texto, salario = '', extra = '') => `<h2 class="top-card-layout__title">Puesto</h2>${extra}` +
  (salario ? `<div class="salary compensation__salary">${salario}</div>` : '') +
  `<div class="show-more-less-html__markup"><p>${relleno}</p><p>${texto}</p></div><button class="show-more-less-html__button">`;

/** Oferta archivada con un texto y leída después con otro; devuelve pay_added. */
function cambio({ antes = '', ahora = '', salarioAhora = '', salarioAntes = '', source = 'linkedin', extra = '', lecturaPrevia = false }) {
  const e = entorno();
  const path = 'data/archivo/4500000001.json';
  const copia = JSON.stringify({ id: '4500000001', source, salary: salarioAntes, description: relleno + '\n' + antes });
  e.repo[path] = copia;
  const j = { id: '4500000001', reports: [], archive: { source } };
  if (lecturaPrevia) { e.web[j.id] = pagina(antes); e.run([j]); e.now += 25 * HOUR; }
  e.web[j.id] = pagina(ahora, salarioAhora, extra);
  const arch = e.run([j]);
  assert.equal(e.repo[path], copia, 'la copia de la denuncia no se toca');
  assert.equal(Boolean(e.repo['data/archivo/4500000001-con-salario.json']), Boolean(j.pay_added));
  assert.equal(arch.pay, j.pay_added ? 1 : 0);
  return j.pay_added;
}

const RANGO = 'Rango de sueldo base\n\n30.000,00\u00a0€/año - 35.000,00\u00a0€/año';

test('detecta el salario añadido en el texto', () => {
  assert.equal(cambio({ ahora: 'Salario: 30.000 - 35.000 € brutos anuales' }).text, 'Salario: 30.000 - 35.000 € brutos anuales');
  for (const ahora of ['Salario: 30.000 brutos', 'Salary band 50-60k', 'Sueldo de 1.400 €/mes', 'Salario: 12 €/hora', 'Ofrecemos 28.000€ b/a']) {
    assert.equal(cambio({ antes: 'Salario competitivo', ahora })?.where, 'texto', ahora);
  }
});

test('detecta el salario añadido en el campo de LinkedIn', () => {
  const p = cambio({ salarioAhora: RANGO });
  assert.equal(p.where, 'campo');
  assert.equal(p.text, '30.000,00 €/año - 35.000,00 €/año');
});

test('copia del userscript: el campo solo cuenta si antes se leyó en LinkedIn sin él', () => {
  assert.equal(cambio({ source: 'denunciante', salarioAhora: RANGO }), undefined);
  assert.equal(cambio({ source: 'denunciante', salarioAhora: RANGO, lecturaPrevia: true })?.where, 'campo');
});

test('no marca lo que no es una corrección', () => {
  const no = (o, m) => assert.equal(cambio(o), undefined, m);
  no({ antes: 'Hola', ahora: 'Hola a todos' }, 'otro cambio');
  no({ antes: 'Salario: 30.000 €', ahora: 'Salario: 30.000 € brutos' }, 'ya lo indicaba');
  no({ antes: 'Salario: 30.000 €', ahora: 'Salario: 35.000 €' }, 'solo cambia la cifra');
  no({ antes: 'Salario:\n30.000 €', ahora: 'Salario: 30.000 €' }, 'mismo texto con otros saltos de línea');
  no({ salarioAntes: RANGO, salarioAhora: RANGO }, 'ya estaba en el campo');
  no({ ahora: '1.200 €/año para formación. Retribución flexible: 1.500 € en ticket comida' }, 'beneficios');
  no({ ahora: 'For this France based position, the pay range is EUR 63.200 - EUR 94.800.' }, 'otro país');
  no({ antes: 'Texto… ver más', ahora: 'Salario: 30.000 €' }, 'copia cortada');
  no({ salarioAhora: RANGO, extra: '<figure class="closed-job">' }, 'campo en una oferta cerrada');
});

test('no se olvida ninguna comprobación con muchas ofertas', () => {
  const e = entorno();
  const jobs = Array.from({ length: 700 }, (_, i) => ({ id: String(4500000000 + i), archive: { source: 'linkedin' }, reports: [] }));
  jobs.forEach((j) => { e.web[j.id] = pagina('x'); });
  delete e.web['4500000300']; // 404: hace falta una segunda comprobación para darla por eliminada
  for (let i = 0; i < 96 * 2; i++) { e.run(jobs); e.now += HOUR / 4; }
  assert.equal(jobs[300].live, 'gone');
  assert.equal(jobs.filter((j) => j.live === 'active').length, 699);
});
