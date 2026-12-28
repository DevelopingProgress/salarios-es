// Comprueba que cada versión del script tiene sus novedades en novedades.json:
// de ahí salen el aviso dentro de LinkedIn y el de la web.
// Uso: node scripts/check-novedades.mjs [commit base]
// Con un commit base, exige además subir @version si el script ha cambiado.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const SCRIPT = 'linkedin-denunciar-oferta-es.user.js';
const fail = (msg) => { console.error('✗ ' + msg); process.exit(1); };
const headerVersion = (src) => (src.match(/^\/\/ @version\s+(\S+)/m) || [])[1] || '';
const parts = (v) => (v.match(/\d+/g) || []).map(Number);
const cmp = (a, b) => {
  const x = parts(a), y = parts(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  }
  return 0;
};

const src = readFileSync(SCRIPT, 'utf8');
const current = headerVersion(src);
const { versions } = JSON.parse(readFileSync('novedades.json', 'utf8'));

if (!Array.isArray(versions) || !versions.length) fail('novedades.json no tiene versiones.');
versions.forEach((v, i) => {
  if (!/^\d+\.\d+\.\d+-es\.\d+$/.test(v.version)) fail('Versión no válida: ' + v.version);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.date)) fail(v.version + ': falta la fecha (AAAA-MM-DD).');
  if (!Array.isArray(v.changes) || !v.changes.length || v.changes.some((c) => typeof c !== 'string' || !c.trim())) {
    fail(v.version + ': explica al menos un cambio en «changes».');
  }
  if (!Array.isArray(v.changes_en) || v.changes_en.length !== v.changes.length || v.changes_en.some((c) => typeof c !== 'string' || !c.trim())) {
    fail(v.version + ': traduce cada cambio al inglés en «changes_en» (lo muestra la web en inglés).');
  }
  if (i && cmp(versions[i - 1].version, v.version) <= 0) fail('Ordena las versiones de la más nueva a la más antigua.');
});
if (versions[0].version !== current) {
  fail(`@version es ${current}, pero la primera entrada de novedades.json es ${versions[0].version}. Añade las novedades de la versión nueva.`);
}

const base = process.argv[2];
if (base) {
  const old = execFileSync('git', ['show', `${base}:${SCRIPT}`], { encoding: 'utf8', maxBuffer: 1e8 });
  if (old !== src && cmp(current, headerVersion(old)) <= 0) {
    fail(`El script ha cambiado, pero @version sigue en ${current}. Súbela y añade sus novedades en novedades.json.`);
  }
}
console.log('✓ ' + current + ' tiene sus novedades.');
