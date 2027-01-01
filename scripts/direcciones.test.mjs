// Lectura de la razón social y el domicilio en los avisos legales (direcciones.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLegal, candidates, pending, toText } from './direcciones.mjs';

test('aviso legal habitual', () => {
  const html = '<p>El titular es <b>Ejemplo Tech, S.L.</b>, con NIF B12345678 y domicilio social en la Calle de Alcal&aacute; 45, 3&ordm; B, 28014 Madrid (Espa&ntilde;a).</p>';
  assert.deepEqual(parseLegal(toText(html), 'EJEMPLO Tech Spain'),
    { legal: 'Ejemplo Tech, S.L.', address: 'Calle de Alcalá 45, 3º B', cp: '28014', town: 'Madrid', province: 'Madrid' });
});

test('otras formas de escribirlo', () => {
  assert.deepEqual(parseLegal('Denominación: ACME IBERICA SAU Domicilio: Av. Diagonal, 211, Barcelona, 08018 CIF: A11111111', 'Acme'),
    { legal: 'ACME IBERICA SAU', address: 'Av. Diagonal, 211', cp: '08018', town: 'Barcelona', province: 'Barcelona' });
  const r = parseLegal('Foo Robotics S.A. Dirección: Paseo Miramón 170, C.P. 20014 Donostia-San Sebastián. Teléfono 943000000', 'Foo Robotics');
  assert.equal(r.address, 'Paseo Miramón 170');
  assert.equal(r.town, 'Donostia-San Sebastián');
  assert.equal(r.province, 'Gipuzkoa');
});

test('avisos legales reales', () => {
  const k = parseLegal('titularidad de K-LAGAN ESPAÑA, S.L. (en adelante, K-LAGAN), con CIF B64705486, domicilio en TRAVESERA DE GRACIA, 73 – 79 7ª PLANTA 08006 BARCELONA (BARCELONA) e inscrita', 'K-LAGAN');
  assert.deepEqual(k, { legal: 'K-LAGAN ESPAÑA, S.L.', address: 'TRAVESERA DE GRACIA, 73 – 79 7ª PLANTA', cp: '08006', town: 'BARCELONA', province: 'Barcelona' });
  assert.equal(parseLegal('ACME SL domicilio Calle Castrobarto 10, 28042 Madrid DATOS DE INSCRIPCIÓN EN EL REGISTRO', 'Acme').town, 'Madrid');
});

test('en caso de duda, nada', () => {
  assert.equal(parseLegal('Banco Santander S.A. domicilio Av. Cantabria s/n, 28660 Boadilla', 'Santander Consumer Finance Global Services'), null, 'otra del grupo');
  const t = 'Otra Cosa S.L., con domicilio social en Calle Mayor 1, 28013 Madrid';
  assert.equal(parseLegal(t, 'Ejemplo'), null, 'otra empresa');
  assert.equal(parseLegal('Ejemplo S.L. con domicilio en 1 Main Street, London', 'Ejemplo'), null, 'fuera de España');
  assert.equal(parseLegal('Ejemplo S.L. Calle Mayor 1. Tenemos 28013 clientes', 'Ejemplo'), null, 'un número cualquiera');
});

test('webs posibles: las de la oferta y las que llevan el nombre', () => {
  assert.deepEqual(candidates('Acme Spain', ['Escribe a jobs@acme.io o a https://www.linkedin.com/company/acme']), ['acme.io', 'acme.es', 'acme.com']);
});

test('solo empresas nuevas; las no encontradas, otra vez a los 30 días', () => {
  const jobs = [['A1', '2026-12-01'], ['B2', '2026-12-05'], ['C3', '2026-12-03'], ['Empresa confidencial', '2026-12-04'], ['', '2026-12-04']].map(([company, first]) => ({ company, first }));
  const data = { companies: { A1: {} }, tried: { C3: '2026-12-10' } };
  assert.deepEqual(pending(jobs, data, Date.parse('2026-12-20')), ['B2']);
  assert.deepEqual(pending(jobs, data, Date.parse('2027-01-20')), ['B2', 'C3']);
});
