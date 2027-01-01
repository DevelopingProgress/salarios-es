// Datos para el formulario del Buzón de la Inspección de Trabajo (itss.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const window = {};
new Function('window', read('sectores.js'))(window);
new Function('window', read('itss.js'))(window);
const { itssPlace, itssActivity, itssField, itssText } = window;

test('provincia y municipio a partir de la ubicación de LinkedIn', () => {
  assert.deepEqual(itssPlace('Madrid'), { province: 'Madrid', town: 'Madrid', approx: false });
  assert.deepEqual(itssPlace('Getafe, Comunidad de Madrid, España'), { province: 'Madrid', town: 'Getafe', approx: false });
  assert.deepEqual(itssPlace('Barcelona y alrededores'), { province: 'Barcelona', town: 'Barcelona', approx: true });
  assert.equal(itssPlace('Valencia/València').province, 'València/ Valencia');
  assert.equal(itssPlace('Vitoria-Gasteiz').province, 'Araba/ Álava');
  assert.deepEqual(itssPlace('Comarca de Avilés'), { province: 'Asturias', town: '', approx: true });
});

test('si la ubicación no basta, no se inventa', () => {
  for (const l of ['España', 'Cataluña, España', 'Medellín', 'Córdoba, Argentina', 'Reading, Inglaterra, Reino Unido', '', undefined]) {
    assert.deepEqual(itssPlace(l), { province: '', town: '', approx: false }, String(l));
  }
});

test('actividad económica', () => {
  assert.equal(itssActivity('Desarrollo de software'), 'Servicios');
  assert.equal(itssActivity('Fabricación de vehículos de motor'), 'Industria');
  assert.equal(itssActivity('Construcción'), 'Construcción');
  assert.equal(itssActivity('Servicios de ingeniería'), 'Servicios');
  assert.equal(itssActivity('Comercio al por menor'), 'Comercio');
  assert.equal(itssActivity('Restauración'), 'Hostelería');
  assert.equal(itssActivity(''), '');
});

test('la descripción cabe en 800 caracteres en todas las ofertas, con los enlaces enteros', () => {
  const { jobs } = JSON.parse(read('data/denunciadas.json'));
  const long = { ...jobs[0], title: 'x'.repeat(400), company: 'y'.repeat(200), location: 'z'.repeat(100), pay_added: { at: '2026-12-29' } };
  for (const j of [...jobs, long]) {
    const s = itssText(j);
    assert.ok(s.length <= 800, j.id + ': ' + s.length);
    assert.ok(s.includes('https://www.linkedin.com/jobs/view/' + j.id + '/'));
    if (j.archive) assert.ok(s.includes('archivo.html?id=' + j.id));
    assert.ok(s.endsWith('Solicito que se compruebe.'));
    assert.ok(itssField(j.company).length <= 60);
  }
});

test('direcciones de empresas: completas, con fuente y con el código postal de su provincia', () => {
  const { companies } = JSON.parse(read('data/empresas.json'));
  for (const [name, c] of Object.entries(companies)) {
    for (const f of ['legal', 'address', 'town', 'province']) assert.ok(c[f] && c[f].length <= 60, name + ': ' + f);
    assert.match(c.source, /^https:\/\//, name);
    const code = window.ITSS_PROVINCES.indexOf(c.province) + 1;
    assert.ok(code > 0, name + ': ' + c.province);
    if (c.cp) assert.match(c.cp, new RegExp('^' + String(code).padStart(2, '0') + '\\d{3}$'), name);
  }
});
