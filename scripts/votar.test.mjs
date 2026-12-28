import test from 'node:test';
import assert from 'node:assert/strict';
import { juzgar } from './votar.mjs';

const relleno = 'Buscamos una persona con ganas de aprender y trabajar en equipo. '.repeat(8);
const voto = (frase, salary = '', location = 'Madrid') => juzgar({ salary, location, description: relleno + '\n' + frase + '\n' + relleno }).voto;

test('👍 si no hay ningún importe', () => {
  assert.equal(voto('Salario competitivo según valía.'), '+1');
  assert.equal(voto('We raised $30M and have €40 billion in revenue.'), '+1');
});

test('👎 si el salario es explícito', () => {
  assert.equal(voto('', 'Rango de sueldo base\n\n20.000,00\u00a0€/año - 30.000,00\u00a0€/año'), '-1');
  assert.equal(voto('', '60.000,00\u00a0US$/año - 120.000,00\u00a0US$/año'), '-1');
  assert.equal(voto('Salary band 50-60k'), '-1');
  assert.equal(voto('Retribución inicial: a partir de 37.000€ b/a en 14 pagas'), '-1');
});

test('👎 si la oferta está fuera de España', () => {
  assert.equal(voto('', '', 'Reading, Inglaterra, Reino Unido'), '-1');
  assert.equal(voto('', '', 'Madrid, Community of Madrid, Spain'), '+1');
});

test('el salario copiado por el userscript no basta para 👎', () => {
  const a = { source: 'denunciante', location: 'Linares', description: relleno };
  assert.equal(juzgar({ ...a, salary: '25K EUR/yr + Commission\n\nActively reviewing applicants' }).voto, null);
  assert.equal(juzgar({ ...a, salary: '' }).voto, '+1');
  assert.equal(juzgar({ ...a, salary: '', description: relleno + '\nSalary range: between 45,000 and 50,000 euros gross\n' }).voto, '-1');
});

test('sin voto si hay dudas', () => {
  assert.equal(voto('', '', 'Unión Europea'), null);
  assert.equal(voto('', '', ''), null);
  assert.equal(voto('1.200 €/año para formación.'), null);
  assert.equal(voto('For this France based position, the pay range is EUR 63.200 - EUR 94.800 per year.'), null);
  assert.equal(voto('Salario: 30.000 brutos'), null);
  assert.equal(voto('', 'Inicio Red Empleos Probar por 0 €'), null);
  assert.equal(juzgar({ location: 'Madrid', description: 'Texto corto' }).voto, null);
  assert.equal(juzgar({ location: 'Madrid', description: relleno + '… ver más' }).voto, null);
});
