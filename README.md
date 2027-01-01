# Salario Claro: denunciar en LinkedIn ofertas sin salario (España)

**Guía paso a paso para configurar Tampermonkey: [`index.html`](index.html)** (es una página web: ábrela en el navegador o publícala con GitHub Pages).

## ¿Qué hace?

Es un script para Tampermonkey. En cada oferta de LinkedIn añade un botón azul **⚑ Denunciar (auto)** junto a «Solicitar» y «Guardar». Con un clic:

1. abre «Denunciar empleo» y elige **Contenido ilegal**;
2. pone País = **España** y Categoría = **Otro**;
3. escribe este mensaje en «otros detalles»:

   > Esta oferta está dirigida a España y no muestra el rango salarial ni la retribución inicial. Desde el 19 de noviembre de 2026, el Real Decreto-ley 39/2026 (que modifica el art. 5.g de la Ley 3/2023, de Empleo y el art. 28 del Estatuto de los Trabajadores) exige transparencia salarial previa al empleo en España. Solicito su revisión por posible contenido ilegal en España.

4. pone el correo **salarios.es.rangos@gmail.com** (fijo y bloqueado en el formulario);
5. marca solo la casilla final «mi denuncia es correcta y completa».

**Nunca envía la denuncia.** Revisa el formulario y pulsa tú «Enviar denuncia». Úsalo solo en ofertas que de verdad no indiquen el salario.

Si un paso falla, el script lo reintenta hasta 5 veces antes de mostrar el error. Para ir a ritmo humano deja al menos 10 segundos entre denuncias. No hay límite por hora.

> **Riesgo de bloqueo:** LinkedIn puede restringir cuentas que envían muchas denuncias. No uses tu cuenta principal: usa una cuenta nueva que no te importe perder (las condiciones de LinkedIn solo permiten una cuenta por persona, así que también puede cerrarla).

Vídeo de demostración: [`media/demo-bf119866.mp4`](media/demo-bf119866.mp4)

## Instalación

1. Instala Tampermonkey: [Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo), [Firefox](https://addons.mozilla.org/es/firefox/addon/tampermonkey/), [Edge](https://microsoftedge.microsoft.com/addons/detail/tampermonkey/iikmkjmpaadaobahmlepeloendndfphd).
2. En Chrome o Edge: ve a `chrome://extensions` (o `edge://extensions`), abre **Detalles** de Tampermonkey y activa **Permitir scripts de usuario** (en versiones antiguas: activa el **Modo de desarrollador** arriba a la derecha).
3. Abre el panel de Tampermonkey → pestaña **+** (nuevo script) → borra la plantilla, pega todo el contenido de [`linkedin-denunciar-oferta-es.user.js`](linkedin-denunciar-oferta-es.user.js) y guarda con Ctrl+S / Cmd+S.
4. Recarga LinkedIn y abre una oferta: verás el botón **⚑ Denunciar (auto)**.

Puedes cambiar el mensaje en el panel **⚙ Config. denuncia** (abajo a la izquierda en las páginas de empleo). El correo es fijo.

## Actualizar

Cuando hay una versión nueva, el script (desde la 2.6.0) lo avisa en las páginas de empleo de LinkedIn y la web muestra el mismo aviso, con los cambios y un enlace a la guía: [Actualizar el script](https://developingprogress.github.io/salarios-es/#actualizar). No se actualiza solo.

### Publicar una versión nueva

1. Sube `@version` en [`linkedin-denunciar-oferta-es.user.js`](linkedin-denunciar-oferta-es.user.js).
2. Añade la versión al principio de [`novedades.json`](novedades.json), con los cambios explicados para quien usa el script, en español (`changes`) y en inglés (`changes_en`). De ahí salen los dos avisos y el [historial de cambios](https://developingprogress.github.io/salarios-es/#historial).

[`scripts/check-novedades.mjs`](scripts/check-novedades.mjs) lo comprueba en cada pull request: falla si el script cambia sin versión nueva o si la versión no tiene novedades.

## Lista pública de ofertas denunciadas

La página principal ([`index.html`](index.html)) es la lista de ofertas denunciadas. Tiene dos guías: **Denunciar manualmente** (`#manual`, sirve también en la app del móvil) y **Denunciar con Tampermonkey** (`#instrucciones`). En los dos casos la denuncia lleva el correo **salarios.es.rangos@gmail.com**: LinkedIn envía ahí la confirmación y la lista publica el enlace de la oferta (nada sobre quien denuncia), con filtros por puesto, empresa, sector, ubicación y ofertas sin votos, en páginas de 25, 50 o 100. Esos datos los toma el script de Google de la página pública de la oferta. Pulsando el número de denuncias de una oferta se ve cada denuncia (número de caso, fechas, estado, decisión de LinkedIn, recurso) y un enlace a toda la correspondencia en `caso.html`, sin datos personales. Se actualiza sola cada 15 minutos (ver [`apps-script/README.md`](apps-script/README.md)).

Cada oferta tiene también **Avisar a la Inspección** ([`itss.html`](itss.html)): los datos de la oferta listos para copiar en el [buzón anónimo de la Inspección de Trabajo](https://oeitss.mites.gob.es/buzonitss/), con una descripción de 800 caracteres como máximo. [`itss.js`](itss.js) deduce la provincia y la actividad económica; [`data/empresas.json`](data/empresas.json) guarda la razón social y el domicilio de las empresas encontradas, con su fuente; la página avisa de que están sin verificar. Cuando llega una oferta de una empresa nueva, [`direcciones.yml`](.github/workflows/direcciones.yml) busca esos datos en el aviso legal de su web; si no están claros, no guarda nada y lo vuelve a intentar a los 30 días. Lo que no se sabe se pide a la persona. La página no envía nada.

La web se puede instalar en el móvil como aplicación (PWA): [`manifest.webmanifest`](manifest.webmanifest), iconos en [`icons/`](icons) y un service worker mínimo ([`sw.js`](sw.js)) que siempre pide la versión de la red y solo usa la copia guardada sin conexión. La pestaña **Instalar la app** (`#app`) explica los pasos para Android e iPhone/iPad.

## Idiomas

La web está en español y en inglés: el botón **English** / **Español** de arriba cambia el idioma y el navegador lo recuerda. `?lang=en` en la dirección abre la web directamente en inglés. El script de Tampermonkey y el mensaje a LinkedIn siguen en español.

El texto fijo se escribe en español en el HTML y su traducción va en [`i18n-en.js`](i18n-en.js), con el texto español como clave; los textos que crea el JavaScript usan `t('español', 'English')` ([`i18n.js`](i18n.js)). [`scripts/i18n.test.mjs`](scripts/i18n.test.mjs) falla en el pull request si a un texto le falta la traducción.

## Sectores

LinkedIn usa más de cien sectores muy detallados. La web los agrupa en 16 generales, definidos en [`sectores.js`](sectores.js) con su nombre en español y en inglés. Los datos guardan siempre el sector original, así que para cambiar los grupos basta con editar ese archivo. Un sector que aún no está en él se asigna por palabras clave o, si ninguna encaja, a «Otros sectores».

## Si algo falla

Los textos de LinkedIn en español pueden cambiar. Si un paso no encuentra un elemento, el aviso dice cuál y el formulario queda abierto para que lo termines manualmente.

---

# English

The website is also available in English: [developingprogress.github.io/salarios-es/?lang=en](https://developingprogress.github.io/salarios-es/?lang=en).

Spanish adaptation of [raizer88/fai-impazzire-hr](https://github.com/raizer88/fai-impazzire-hr) (MIT licence, see LICENSE).
A Tampermonkey userscript: on a LinkedIn job page it adds a blue **⚑ Denunciar (auto)** button next to Apply/Save.
One click opens "Report this job", picks **Illegal content**, sets Country = **Spain**, Category = **Other**,
pastes the message below, fills the email field with **salarios.es.rangos@gmail.com** (fixed and locked), and ticks only the final "accurate and complete" box.
**It never submits.** You check the form and press Submit yourself.

## What changed from the Italian original

- Country: España / Spain instead of Italia.
- Default message (Spanish), based on Real Decreto-ley 39/2026 (in force since 19 November 2026):

  > Esta oferta está dirigida a España y no muestra el rango salarial ni la retribución inicial. Desde el 19 de noviembre de 2026, el Real Decreto-ley 39/2026 (que modifica el art. 5.g de la Ley 3/2023, de Empleo y el art. 28 del Estatuto de los Trabajadores) exige transparencia salarial previa al empleo en España. Solicito su revisión por posible contenido ilegal en España.

  You can edit it in the **⚙ Config. denuncia** panel (bottom left on job pages).
- Email field always set to `salarios.es.rangos@gmail.com` (constant `REPORT_EMAIL`). The field in LinkedIn's form is made read-only and restored before submit, so every confirmation reaches that inbox and is published in the "Ofertas denunciadas" tab of [`index.html`](index.html#denunciadas).
- Panel, button and status messages in Spanish.
- Recognises LinkedIn's interface in Spanish and English (Italian kept as a fallback).
- No auto-update link, so Tampermonkey won't swap it back for the Italian version.

## Install

1. Install Tampermonkey ([Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo), [Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)).
2. Tampermonkey Dashboard → **+** (new script) → delete the template, paste the whole content of `linkedin-denunciar-oferta-es.user.js`, save with Ctrl+S / Cmd+S.
3. On Chrome, if nothing appears: chrome://extensions → Tampermonkey → Details → turn on **Allow user scripts**.
4. If you also installed the Italian script, disable it.

## Update

From 2.6.0 on, the script shows a notice on LinkedIn job pages when a new version is out, with the changes and a link to the
[update guide](https://developingprogress.github.io/salarios-es/#actualizar); the site shows the same notice and the full [version history](https://developingprogress.github.io/salarios-es/#historial). It never updates itself.
To release a version, bump `@version` and add an entry at the top of [`novedades.json`](novedades.json), in Spanish and English; a pull request check enforces both.

## Caveat

The Spanish-language LinkedIn labels (e.g. "Denunciar empleo", "Contenido ilegal", "Siguiente") are best guesses and
have not been tested live (the original was checked against LinkedIn in Italian). If a step stops, the toast says
which one and the form stays open for you to finish manually.

## Votes on reported jobs

Each reported job gets a GitHub issue labelled `votos`, opened by
[`.github/workflows/votos.yml`](.github/workflows/votos.yml) (on every update of
`data/denunciadas.json` and hourly). People vote with a 👍 (the job really shows no salary) or
👎 (it does show one, or it is not in Spain) reaction on that issue, so voting needs a GitHub account. The
"Ofertas denunciadas" tab reads the counts straight from the GitHub API, counts only issues
opened by `github-actions[bot]`, and hides jobs with at least 3 👎 and more 👎 than 👍 as
"en duda" (a checkbox shows them again). No votes are stored in Google Apps Script.

The same workflow then runs [`scripts/votar.mjs`](scripts/votar.mjs), which votes as
`github-actions[bot]` on jobs nobody has voted on yet, using fixed rules on the archived text in
`data/archivo/`: 👍 when it has no trace of an amount, 👎 when it clearly states the pay
or the location is in another country. Anything
else gets no vote and the label
[`revisar`](https://github.com/developingprogress/salarios-es/issues?q=label%3Arevisar), which is
removed once someone votes. A pay shown only in the salary field of a userscript copy also counts as
doubtful, and the program withdraws its own 👎 if the rules or the copy no longer support it. Jobs without an archived copy wait 24 hours before getting the label.
The reason for each decision is in the run summary.
