// Agrupación de los sectores de LinkedIn en sectores generales (sectores.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const window = {};
new Function('window', readFileSync(new URL('../sectores.js', import.meta.url), 'utf8'))(window);
const { sectorGroups, sectorEn } = window;

test('un sector de LinkedIn pasa a su grupo, en los dos idiomas', () => {
  assert.deepEqual(sectorGroups('Servicios y consultoría de TI'), ['Tecnología y telecomunicaciones']);
  assert.deepEqual(sectorGroups('Servicios y consultoría de TI', true), ['Technology and telecoms']);
});

test('varios sectores: cada grupo una sola vez', () => {
  assert.deepEqual(sectorGroups('Banca, Mercados de capitales y Servicios y consultoría de TI'),
    ['Banca, finanzas y seguros', 'Tecnología y telecomunicaciones']);
  assert.deepEqual(sectorGroups('Telecomunicaciones, Tecnología, información y medios de comunicación y Servicios y consultoría de TI'),
    ['Tecnología y telecomunicaciones']);
});

test('sectores nuevos: por palabras o en «Otros sectores»', () => {
  assert.deepEqual(sectorGroups('Fabricación de muebles'), ['Industria y fabricación']);
  assert.deepEqual(sectorGroups('Algo desconocido'), ['Otros sectores']);
  assert.deepEqual(sectorGroups(''), []);
  assert.deepEqual(sectorGroups(undefined), []);
});

test('nombre original en inglés', () => {
  assert.equal(sectorEn('Banca y Servicios financieros'), 'Banking · Financial Services');
  assert.equal(sectorEn('Sector nuevo'), 'Sector nuevo');
});
