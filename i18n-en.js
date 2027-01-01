// Traducción inglesa del texto fijo de index.html, caso.html y archivo.html: español -> inglés.
// La clave es el texto de la página, etiquetas incluidas: si cambias uno, cambia aquí la clave y la traducción
// (scripts/i18n.test.mjs lo comprueba). La usa i18n.js.
window.I18N_EN = {
  'Salario Claro · Ofertas de LinkedIn sin salario denunciadas en España':
    'Salario Claro · LinkedIn job ads without pay reported in Spain',
  'Guía para instalar Tampermonkey y el script que rellena la denuncia de ofertas de LinkedIn sin salario en España.':
    'Guide to installing Tampermonkey and the script that fills in the report for LinkedIn job ads without pay in Spain.',
  'ℹ️ <span class="ab-l">Qué es y por qué</span><span class="ab-s">¿Qué es?</span>':
    'ℹ️ <span class="ab-l">What this is and why</span><span class="ab-s">About</span>',
  'Ofertas denunciadas':
    'Reported job ads',
  'Ofertas':
    'Job ads',
  'Denunciar manualmente':
    'Report manually',
  'Manual':
    'Manual',
  'Denunciar con Tampermonkey':
    'Report with Tampermonkey',
  'Automático':
    'Automatic',
  'Instalar la app':
    'Install the app',
  'App':
    'App',
  'Cerrar el aviso':
    'Close this notice',
  'Si usas el script de Tampermonkey, actualízalo.':
    'If you use the Tampermonkey script, update it.',
  'Qué ha cambiado':
    'What has changed',
  'Cómo actualizar':
    'How to update',
  'Todos los cambios':
    'All changes',
  'Ofertas denunciadas por no indicar el salario':
    'Job ads reported for not stating pay',
  'Ofertas de LinkedIn dirigidas a España denunciadas <a href="#manual">manualmente</a> o <a href="#instrucciones">con Tampermonkey</a> por no mostrar la retribución inicial, como exige el Real Decreto-ley 39/2026. Solo aparecen las denuncias cuya recepción ha confirmado LinkedIn por correo.':
    'LinkedIn job ads aimed at Spain, reported <a href="#manual">manually</a> or <a href="#instrucciones">with Tampermonkey</a> for not showing the starting pay, as required by Royal Decree-law 39/2026. Only reports whose receipt LinkedIn has confirmed by email are listed. Job titles and locations appear as they are on LinkedIn, often in Spanish.',
  'ofertas':
    'job ads',
  'denuncias':
    'reports',
  'empresas':
    'companies',
  'ya no publicadas':
    'no longer live',
  'Decisiones de LinkedIn':
    'LinkedIn decisions',
  'sin decisión':
    'awaiting decision',
  'ofertas retiradas':
    'ads removed',
  'denuncias rechazadas':
    'reports rejected',
  'días hasta la decisión (media)':
    'days to decision (average)',
  'Buscar por puesto o n.º de caso':
    'Search by job title or case no.',
  'Buscar por puesto o número de caso':
    'Search by job title or case number',
  'Empresa':
    'Company',
  'Sector':
    'Sector',
  'Ubicación':
    'Location',
  'Estado':
    'Status',
  'Quitar filtros':
    'Clear filters',
  'Cargando ofertas…':
    'Loading job ads…',
  '<input type="checkbox" id="only-unvoted"> Solo ofertas sin votos todavía (<span id="unvoted-n"></span>): ni 👍 ni 👎.':
    '<input type="checkbox" id="only-unvoted"> Only ads with no votes yet (<span id="unvoted-n"></span>): neither 👍 nor 👎.',
  '<input type="checkbox" id="show-disputed"> Mostrar también <span id="disputed-n"></span> en duda (al menos 3 votos 👎 y más 👎 que 👍).':
    '<input type="checkbox" id="show-disputed"> Also show <span id="disputed-n"></span> in dispute (at least 3 👎 votes and more 👎 than 👍).',
  'Resumen por empresa, sector y ubicación':
    'Summary by company, sector and location',
  'Empresas':
    'Companies',
  'Sectores':
    'Sectors',
  'Ubicaciones':
    'Locations',
  'Páginas de la lista':
    'List pages',
  'Oferta':
    'Job ad',
  'Última denuncia':
    'Last report',
  'Denuncias':
    'Reports',
  '¿Es verdad que la oferta no indica el salario? Vota en GitHub.':
    'Is it true that the ad does not state the pay? Vote on GitHub.',
  '¿Sin salario?':
    'No pay stated?',
  '<strong>Votos:</strong> cada oferta tiene una votación en GitHub. Pulsa 👍 o 👎 en la fila para abrirla y vota con una reacción (hace falta una cuenta de GitHub, una por persona). 👍 = la oferta de verdad no indica el salario; 👎 = sí lo indica, o la oferta no es para España, y la denuncia es un error. Si el texto guardado no deja dudas, el primer voto lo pone un programa automático (github-actions). Las ofertas con al menos 3 👎 y más 👎 que 👍 se ocultan como «en duda».':
    '<strong>Votes:</strong> each ad has a poll on GitHub. Click 👍 or 👎 in the row to open it and vote with a reaction (you need a GitHub account, one per person). 👍 = the ad really does not state the pay; 👎 = it does, or the ad is not for Spain, and the report is a mistake. If the saved text leaves no doubt, the first vote is cast by an automated program (github-actions). Ads with at least 3 👎 and more 👎 than 👍 are hidden as “disputed”.',
  '<strong>¿Sigue publicada?</strong> Cada oferta se comprueba en LinkedIn una vez al día. «Cerrada en LinkedIn» = ya no acepta solicitudes; «Ya no está en LinkedIn» = la oferta se ha eliminado (la haya retirado LinkedIn o la empresa). Cuando LinkedIn comunica que ha retirado una oferta, se comprueba cada 6 horas si de verdad ya no está publicada; si sigue, aparece «Retirada según LinkedIn, pero sigue publicada».':
    '<strong>Still live?</strong> Each ad is checked on LinkedIn once a day. “Closed on LinkedIn” = no longer accepting applications; “No longer on LinkedIn” = the ad has been deleted (by LinkedIn or by the company). When LinkedIn says it has removed an ad, it is checked every 6 hours to confirm that it is really gone; if it is still live, it is marked “Removed per LinkedIn, but still live”.',
  '<strong>¿Han añadido el salario?</strong> En cada comprobación se compara la oferta con la copia archivada. Si la copia no indicaba el salario y la oferta ahora sí, aparece «Añadió el salario tras la denuncia» y el archivo muestra las dos versiones. La denuncia era correcta cuando se hizo. La fecha es la de detección, no la del cambio, y solo se puede comparar si hay copia archivada.':
    '<strong>Pay added later?</strong> At each check the ad is compared with its archived copy. If the copy did not state the pay and the ad now does, it is marked “Pay added after the report” and the archive shows both versions. The report was correct when it was made. The date is when the change was detected, not when it was made, and only ads with an archived copy can be compared.',
  '<strong>Seguimiento:</strong> pulsa el número de denuncias de una oferta para ver cada denuncia: número de caso de LinkedIn, fechas, tiempo transcurrido, estado, decisión y recurso, con un enlace a toda la correspondencia (sin datos personales). El estado se deduce de los correos de LinkedIn; si un correo no deja clara la decisión, aparece como «LinkedIn ha respondido» y puedes leerlo entero.':
    '<strong>Tracking:</strong> click the number of reports for an ad to see each report: LinkedIn case number, dates, elapsed time, status, decision and appeal, with a link to the full correspondence (personal data removed; the emails are mostly in Spanish). The status is derived from LinkedIn’s emails; when an email does not make the decision clear, it shows as “LinkedIn replied” and you can read it in full.',
  '<strong>Importante:</strong> la lista recoge denuncias recibidas por LinkedIn, no una decisión de LinkedIn ni de ninguna autoridad. Una oferta puede haberse corregido o retirado después. No se guarda ningún dato de quien denuncia.':
    '<strong>Important:</strong> the list shows reports received by LinkedIn, not a decision by LinkedIn or any authority. An ad may have been corrected or removed afterwards. No data about the people who report is stored.',
  'Denunciar una oferta':
    'Report a job ad',
  'Instalar el script automático':
    'Install the automatic script',
  'Datos en bruto: <a id="raw" href="data/denunciadas.json">JSON</a>.<span id="updated"></span>':
    'Raw data: <a id="raw" href="data/denunciadas.json">JSON</a>.<span id="updated"></span>',
  'Sirve en el navegador y en la app de LinkedIn del móvil, sin instalar nada. Lo importante es poner el correo <code>salarios.es.rangos@gmail.com</code>: así la confirmación de LinkedIn llega allí y la oferta aparece en la <a href="#denunciadas">lista</a>.':
    'Works in the browser and in the LinkedIn mobile app, with nothing to install. The important part is to enter the email <code>salarios.es.rangos@gmail.com</code>: that way LinkedIn’s confirmation arrives there and the ad appears in the <a href="#denunciadas">list</a>.',
  'Correo para el formulario':
    'Email for the form',
  'salarios.es.rangos@gmail.com':
    'salarios.es.rangos@gmail.com',
  'Copiar correo':
    'Copy email',
  'Mensaje para «otros detalles»':
    'Message for “other details” (in Spanish: paste it as it is)',
  'Copiar mensaje':
    'Copy message',
  'Paso a paso':
    'Step by step',
  'Abre la oferta':
    'Open the job ad',
  'Comprueba que está dirigida a España y que no indica el salario ni en la descripción ni en los datos de la oferta.':
    'Check that it is aimed at Spain and that it does not state the pay, either in the description or in the ad’s details.',
  'Abre «Denunciar empleo»':
    'Open “Report this job”',
  'Pulsa el menú <strong>⋯</strong> de la oferta (junto a «Solicitar» y «Guardar», o arriba a la derecha en la app) y elige <strong>Denunciar empleo</strong>.':
    'Click the ad’s <strong>⋯</strong> menu (next to “Apply” and “Save”, or at the top right in the app) and choose <strong>Report this job</strong>.',
  'Elige «Contenido ilegal»':
    'Choose “Illegal content”',
  'Selecciona <strong>Contenido ilegal</strong> y pulsa <strong>Siguiente</strong>.':
    'Select <strong>Illegal content</strong> and click <strong>Next</strong>.',
  'Rellena el formulario':
    'Fill in the form',
  '¿Dónde es ilegal esto? → <strong>España</strong>':
    'Where is this illegal? → <strong>Spain</strong>',
  'Categoría de contenido ilegal → <strong>Otro</strong>':
    'Category of illegal content → <strong>Other</strong>',
  '¿Hay otros detalles…? → pega el <strong>mensaje</strong> de arriba':
    'Any other details…? → paste the <strong>message</strong> above',
  'Correo electrónico → <strong>salarios.es.rangos@gmail.com</strong> (borra el tuyo si aparece)':
    'Email → <strong>salarios.es.rangos@gmail.com</strong> (delete yours if it is filled in)',
  'Marca la casilla final de confirmación':
    'Tick the final confirmation box',
  'Envía':
    'Submit',
  'Pulsa <strong>Enviar denuncia</strong>. En unos minutos LinkedIn manda la confirmación a ese correo y la oferta se añade sola a la lista.':
    'Click <strong>Submit report</strong>. Within a few minutes LinkedIn sends the confirmation to that email and the ad is added to the list automatically.',
  '<strong>Qué se publica:</strong> solo el enlace de la oferta y sus datos públicos (puesto, empresa, ubicación, sector). Nada sobre ti: ni tu nombre ni tu cuenta. Si dejas tu propio correo, la denuncia llega igual a LinkedIn, pero no aparecerá en la lista.':
    '<strong>What is published:</strong> only the link to the ad and its public details (job title, company, location, sector). Nothing about you: neither your name nor your account. If you leave your own email in, the report still reaches LinkedIn, but it will not appear in the list.',
  '<strong>Úsalo con criterio.</strong> Denuncia solo ofertas que de verdad no indican el salario, y ve con calma: LinkedIn puede restringir cuentas que envían muchas denuncias seguidas.':
    '<strong>Use it responsibly.</strong> Only report ads that really do not state the pay, and take it slowly: LinkedIn may restrict accounts that send many reports in a row.',
  'Denunciar con Tampermonkey (automático)':
    'Report with Tampermonkey (automatic)',
  'Desde el 19 de noviembre de 2026 las ofertas de empleo en España deben indicar la retribución inicial. Este script de Tampermonkey rellena por ti el formulario de denuncia de LinkedIn en el ordenador. Tú solo revisas y pulsas «Enviar». En el móvil, o sin instalar nada, usa la <a href="#manual">denuncia manual</a>.':
    'Since 19 November 2026, job ads in Spain must state the starting pay. This Tampermonkey script fills in LinkedIn’s report form for you on a computer. You only check it and click “Submit”. On a phone, or without installing anything, <a href="#manual">report manually</a>. The script’s own buttons and notices are in Spanish; it works with LinkedIn in Spanish or English.',
  'Con un clic en ⚑ Denunciar (auto), el script:':
    'With one click on ⚑ Denunciar (auto), the script:',
  'abre «Denunciar empleo» y elige <em>Contenido ilegal</em>;':
    'opens “Report this job” and chooses <em>Illegal content</em>;',
  'pone País = <em>España</em> y Categoría = <em>Otro</em>;':
    'sets Country = <em>Spain</em> and Category = <em>Other</em>;',
  'escribe el mensaje legal (abajo) en «otros detalles»;':
    'writes the legal message (below) in “other details”;',
  'pone el correo <code>salarios.es.rangos@gmail.com</code> (fijo, no se puede cambiar);':
    'enters the email <code>salarios.es.rangos@gmail.com</code> (fixed, it cannot be changed);',
  'marca solo la casilla final de confirmación.':
    'ticks only the final confirmation box.',
  '<strong>Nunca envía la denuncia.</strong> El último clic es siempre tuyo.':
    '<strong>It never submits the report.</strong> The last click is always yours.',
  '<strong>Riesgo de bloqueo en LinkedIn.</strong> LinkedIn puede restringir o suspender cuentas que envían muchas denuncias o que parecen automatizadas. <ul> <li><strong>No uses tu cuenta personal o profesional principal.</strong> Usa una cuenta nueva que no te importe perder. Ten en cuenta que las condiciones de LinkedIn permiten una sola cuenta por persona, así que esa cuenta también puede ser cerrada.</li> <li>Ve con calma: lee cada oferta antes de denunciarla. El script deja como mínimo 10 segundos entre denuncias.</li> <li>Denuncia solo ofertas que de verdad no indican el salario.</li> </ul>':
    '<strong>Risk of being blocked on LinkedIn.</strong> LinkedIn may restrict or suspend accounts that send many reports or that look automated. <ul> <li><strong>Do not use your main personal or professional account.</strong> Use a new account that you would not mind losing. Bear in mind that LinkedIn’s terms allow only one account per person, so that account may be closed too.</li> <li>Take it slowly: read each ad before reporting it. The script leaves at least 10 seconds between reports.</li> <li>Only report ads that really do not state the pay.</li> </ul>',
  'Mira cómo funciona':
    'See how it works',
  '<source src="media/demo-bf119866.mp4" type="video/mp4"> Tu navegador no puede reproducir el vídeo. <a href="media/demo-bf119866.mp4">Descárgalo aquí</a>.':
    '<source src="media/demo-bf119866.mp4" type="video/mp4"> Your browser cannot play the video. <a href="media/demo-bf119866.mp4">Download it here</a>.',
  'Vídeo sin sonido. Los datos personales de terceros aparecen difuminados.':
    'Video without sound, recorded in Spanish. Other people’s personal data is blurred.',
  'Configuración en 5 pasos':
    'Set up in 5 steps',
  'Instala Tampermonkey':
    'Install Tampermonkey',
  'Es una extensión gratuita para ejecutar scripts de usuario. Elige tu navegador:':
    'It is a free extension for running user scripts. Choose your browser:',
  'Después, fija el icono de Tampermonkey en la barra (icono de la pieza de puzle → chincheta).':
    'Then pin the Tampermonkey icon to the toolbar (puzzle-piece icon → pin).',
  'Permite los scripts de usuario (Chrome y Edge)':
    'Allow user scripts (Chrome and Edge)',
  'Abre <code>chrome://extensions</code> (en Edge, <code>edge://extensions</code>), pulsa <strong>Detalles</strong> en Tampermonkey y activa <strong>Permitir scripts de usuario</strong>.':
    'Open <code>chrome://extensions</code> (in Edge, <code>edge://extensions</code>), click <strong>Details</strong> under Tampermonkey and turn on <strong>Allow user scripts</strong>.',
  'Si no ves esa opción, activa el <strong>Modo de desarrollador</strong> arriba a la derecha de la página de extensiones. En Firefox no hace falta.':
    'If you do not see that option, turn on <strong>Developer mode</strong> at the top right of the extensions page. Firefox does not need this.',
  'Añade el script':
    'Add the script',
  '<strong>Opción rápida:</strong> pulsa el botón. Tampermonkey abrirá una pantalla de instalación: pulsa <strong>Instalar</strong>.':
    '<strong>Quick option:</strong> click the button. Tampermonkey will open an installation screen: click <strong>Install</strong>.',
  'Instalar el script':
    'Install the script',
  '<strong>Si no se abre Tampermonkey:</strong> haz clic en el icono de Tampermonkey → <strong>Crear un nuevo script</strong>. Borra la plantilla, pega todo el contenido de <a href="linkedin-denunciar-oferta-es.user.js"><code>linkedin-denunciar-oferta-es.user.js</code></a> y guarda con <kbd>Ctrl</kbd>+<kbd>S</kbd> (<kbd>Cmd</kbd>+<kbd>S</kbd> en Mac).':
    '<strong>If Tampermonkey does not open:</strong> click the Tampermonkey icon → <strong>Create a new script</strong>. Delete the template, paste the whole content of <a href="linkedin-denunciar-oferta-es.user.js"><code>linkedin-denunciar-oferta-es.user.js</code></a> and save with <kbd>Ctrl</kbd>+<kbd>S</kbd> (<kbd>Cmd</kbd>+<kbd>S</kbd> on a Mac).',
  'Copiar el código del script':
    'Copy the script’s code',
  'Comprueba que está activo':
    'Check that it is on',
  'En el panel de Tampermonkey debe aparecer <em>LinkedIn – Denunciar oferta sin salario (España)</em> con el interruptor encendido. Si tenías instalada la versión italiana, desactívala.':
    'The Tampermonkey dashboard should list <em>LinkedIn – Denunciar oferta sin salario (España)</em> with its switch on. If you had the Italian version installed, turn it off.',
  'Úsalo en una oferta':
    'Use it on a job ad',
  'Recarga LinkedIn y abre una oferta sin salario. Junto a «Solicitar» y «Guardar» verás el botón azul <strong>⚑ Denunciar (auto)</strong>. Púlsalo, espera a que se rellene el formulario, revísalo y pulsa <strong>Enviar denuncia</strong>.':
    'Reload LinkedIn and open a job ad without pay. Next to “Apply” and “Save” you will see the blue button <strong>⚑ Denunciar (auto)</strong>. Click it, wait for the form to be filled in, check it and click <strong>Submit report</strong>.',
  'Actualizar el script':
    'Update the script',
  'El script te avisa en LinkedIn cuando hay una versión nueva (desde la 2.6.0), pero no se actualiza solo. Hazlo en el mismo navegador donde lo tienes instalado:':
    'The script tells you on LinkedIn when there is a new version (from 2.6.0 on), but it does not update itself. Do this in the same browser where you have it installed:',
  'Abre la versión nueva':
    'Open the new version',
  'Pulsa el botón. Tampermonkey reconoce que ya tienes el script y te propone sustituirlo: pulsa <strong>Actualizar</strong> (o <strong>Reinstalar</strong>).':
    'Click the button. Tampermonkey recognises that you already have the script and offers to replace it: click <strong>Update</strong> (or <strong>Reinstall</strong>).',
  '<strong>Si no se abre Tampermonkey</strong> (puede pasar en Safari, también en el iPhone): copia el código, abre el panel de Tampermonkey, entra en <em>LinkedIn – Denunciar oferta sin salario (España)</em>, borra todo, pega el código nuevo y guarda. No crees un script nuevo: tendrías dos.':
    '<strong>If Tampermonkey does not open</strong> (this can happen in Safari, also on iPhone): copy the code, open the Tampermonkey dashboard, open <em>LinkedIn – Denunciar oferta sin salario (España)</em>, delete everything, paste the new code and save. Do not create a new script: you would end up with two.',
  'Comprueba la versión':
    'Check the version',
  'En el panel de Tampermonkey, el script debe tener la versión <strong id="latest-version">más reciente</strong>.':
    'In the Tampermonkey dashboard, the script should show the <strong id="latest-version">latest</strong> version.',
  'Recarga LinkedIn':
    'Reload LinkedIn',
  'Las pestañas que ya tenías abiertas siguen con la versión anterior hasta que las recargas. Si Tampermonkey te pide permiso para conectar con <code>script.google.com</code> (archivo de ofertas) o <code>developingprogress.github.io</code> (avisos de versión), acéptalo.':
    'Tabs that were already open keep the previous version until you reload them. If Tampermonkey asks for permission to connect to <code>script.google.com</code> (ad archive) or <code>developingprogress.github.io</code> (version notices), accept it.',
  'Lo que ha cambiado en cada versión: <a href="#historial">historial de cambios del script</a>.':
    'What has changed in each version: <a href="#historial">script version history</a>.',
  'El mensaje que se envía':
    'The message that is sent (in Spanish)',
  'Puedes cambiarlo en el panel <strong>⚙ Config. denuncia</strong>, abajo a la izquierda en las páginas de empleo. El correo <code>salarios.es.rangos@gmail.com</code> es fijo.':
    'You can change it in the <strong>⚙ Config. denuncia</strong> panel, at the bottom left of LinkedIn’s job pages. The email <code>salarios.es.rangos@gmail.com</code> is fixed.',
  '<strong>Qué pasa con tu denuncia:</strong> LinkedIn envía la confirmación a <code>salarios.es.rangos@gmail.com</code>. Desde ese correo, el enlace de la oferta se publica automáticamente en la <a href="#denunciadas">lista de ofertas denunciadas</a>. No se publica nada sobre ti: ni tu nombre ni tu cuenta. Al denunciar, el script guarda también una copia del texto de la oferta y una captura de pantalla como prueba. En la captura no aparece ninguna persona: ni tú, ni reclutadores, ni tus contactos, ni fotos. Cuando LinkedIn confirma la denuncia, la captura se publica en el archivo de la oferta para que cualquiera, también un juzgado o la Inspección de Trabajo, pueda descargarla y comprobarla.':
    '<strong>What happens to your report:</strong> LinkedIn sends the confirmation to <code>salarios.es.rangos@gmail.com</code>. From that email, the link to the ad is published automatically in the <a href="#denunciadas">list of reported job ads</a>. Nothing about you is published: neither your name nor your account. When you report, the script also saves a copy of the ad’s text and a screenshot as evidence. No person appears in the screenshot: not you, nor recruiters, nor your contacts, nor any photos. When LinkedIn confirms the report, the screenshot is published in the ad’s archive so that anyone, including a court or the Labour Inspectorate, can download and check it.',
  '<strong>Úsalo con criterio.</strong> Denuncia solo las ofertas dirigidas a España que de verdad no indican el salario ni en la descripción ni en los datos de la oferta.':
    '<strong>Use it responsibly.</strong> Only report ads aimed at Spain that really do not state the pay, either in the description or in the ad’s details.',
  'Problemas frecuentes':
    'Common problems',
  'No aparece el botón ⚑ Denunciar (auto)':
    'The ⚑ Denunciar (auto) button does not appear',
  'Recarga la página con <kbd>F5</kbd>. Comprueba que el script está activo en Tampermonkey y, en Chrome o Edge, que «Permitir scripts de usuario» está activado (paso 2).':
    'Reload the page with <kbd>F5</kbd>. Check that the script is on in Tampermonkey and, in Chrome or Edge, that “Allow user scripts” is on (step 2).',
  'El formulario se queda a medias':
    'The form is left half filled in',
  'LinkedIn cambia sus textos a veces. El aviso del script indica en qué paso se ha parado; el formulario queda abierto para que lo termines manualmente.':
    'LinkedIn sometimes changes its wording. The script’s notice says which step it stopped at; the form stays open so that you can finish it manually.',
  'Sale «Intento 2/5 fallido…»':
    'It says «Intento 2/5 fallido…» (attempt 2/5 failed)',
  'LinkedIn a veces tarda en abrir el menú o el formulario. El script lo reintenta solo hasta 5 veces, con una pausa entre intentos. Solo muestra el error si fallan los 5.':
    'LinkedIn is sometimes slow to open the menu or the form. The script retries by itself up to 5 times, with a pause between attempts. It only shows the error if all 5 fail.',
  'Sale «Espera … antes de la siguiente denuncia»':
    'It says «Espera … antes de la siguiente denuncia» (wait before the next report)',
  'Es la espera mínima del script: 10 segundos entre denuncias. Las versiones anteriores a la 2.8.0 esperan 30 segundos y paran tras 10 denuncias por hora: <a href="#actualizar">actualiza el script</a> para quitar ese límite y acortar la espera.':
    'This is the script’s minimum wait: 10 seconds between reports. Versions before 2.8.0 wait 30 seconds and stop after 10 reports per hour: <a href="#actualizar">update the script</a> to remove that limit and shorten the wait.',
  '¿El script envía algo por su cuenta?':
    'Does the script send anything on its own?',
  'No. Solo rellena campos en tu navegador. La denuncia se envía únicamente cuando pulsas «Enviar denuncia».':
    'It never submits the report: it only fills in the form, and the report goes to LinkedIn only when you click “Submit report”. It does save a copy of the ad and a screenshot as evidence, as explained above.',
  'Ver las ofertas ya denunciadas':
    'See the job ads already reported',
  'Historial de cambios del script':
    'Script version history',
  'Todas las versiones del script de Tampermonkey, de la más nueva a la más antigua. Tu versión aparece en el panel de Tampermonkey.':
    'All versions of the Tampermonkey script, from newest to oldest. Your version is shown in the Tampermonkey dashboard.',
  'Ver los cambios del código en GitHub':
    'See the code changes on GitHub',
  'Cargando…':
    'Loading…',
  'Añadir la app a la pantalla de inicio':
    'Add the app to your home screen',
  'Puedes instalar esta web en el móvil como una aplicación: tendrá su propio icono, se abrirá a pantalla completa y mostrará la última versión de la lista guardada aunque no tengas conexión. No ocupa casi espacio y no pide ningún permiso.':
    'You can install this site on your phone as an app: it will have its own icon, open in full screen and show the last saved version of the list even when you are offline. It takes up almost no space and asks for no permissions.',
  'Instalar la aplicación':
    'Install the app',
  'Tu navegador no ofrece ahora la instalación con un clic (pasa en Safari y Firefox, o si cerraste antes el aviso de instalación). Usa los pasos de tu sistema.':
    'Your browser is not offering one-click installation right now (this happens in Safari and Firefox, or if you closed the installation prompt earlier). Follow the steps for your system.',
  'Android (Chrome, Edge, Samsung Internet)':
    'Android (Chrome, Edge, Samsung Internet)',
  'Abre <strong>developingprogress.github.io/salarios-es</strong> en Chrome.':
    'Open <strong>developingprogress.github.io/salarios-es</strong> in Chrome.',
  'Si aparece el botón <strong>Instalar la aplicación</strong> de arriba o un aviso abajo, púlsalo y confirma con <strong>Instalar</strong>.':
    'If the <strong>Install the app</strong> button appears above, or a prompt appears below, tap it and confirm with <strong>Install</strong>.',
  'Si no, toca el menú <strong>⋮</strong> (arriba a la derecha) y elige <strong>Añadir a pantalla de inicio</strong> o <strong>Instalar aplicación</strong>. En Samsung Internet, el menú es <strong>☰</strong> → <strong>Añadir página a</strong> → <strong>Pantalla de inicio</strong>.':
    'If not, tap the <strong>⋮</strong> menu (top right) and choose <strong>Add to Home screen</strong> or <strong>Install app</strong>. In Samsung Internet, the menu is <strong>☰</strong> → <strong>Add page to</strong> → <strong>Home screen</strong>.',
  'Confirma con <strong>Instalar</strong> (o <strong>Añadir</strong>). El icono <strong>Salario Claro</strong> aparece en la pantalla de inicio o en el cajón de aplicaciones.':
    'Confirm with <strong>Install</strong> (or <strong>Add</strong>). The <strong>Salario Claro</strong> icon appears on the home screen or in the app drawer.',
  'Ordenador (Chrome o Edge en Windows, Mac o Linux)':
    'Computer (Chrome or Edge on Windows, Mac or Linux)',
  'Abre la web en Chrome o Edge.':
    'Open the site in Chrome or Edge.',
  'Pulsa el botón <strong>Instalar la aplicación</strong> de arriba (aparece cuando el navegador permite instalarla). También puedes usar el icono de instalar (una pantalla con una flecha) a la derecha de la barra de direcciones.':
    'Click the <strong>Install the app</strong> button above (it appears when the browser allows installation). You can also use the install icon (a screen with an arrow) at the right of the address bar.',
  'Si no aparece: en Chrome, menú <strong>⋮</strong> → <strong>Transmitir, guardar y compartir</strong> → <strong>Instalar página como aplicación</strong>. En Edge, menú <strong>⋯</strong> → <strong>Aplicaciones</strong> → <strong>Instalar este sitio como una aplicación</strong>.':
    'If it does not appear: in Chrome, <strong>⋮</strong> menu → <strong>Cast, save, and share</strong> → <strong>Install page as app</strong>. In Edge, <strong>⋯</strong> menu → <strong>Apps</strong> → <strong>Install this site as an app</strong>.',
  'Confirma con <strong>Instalar</strong>. La app aparece en el menú de inicio (Windows) o en Aplicaciones (Mac) y se puede anclar a la barra de tareas.':
    'Confirm with <strong>Install</strong>. The app appears in the Start menu (Windows) or in Applications (Mac) and can be pinned to the taskbar.',
  'Firefox y Safari en Mac: Safari 17 o posterior, menú <strong>Archivo</strong> → <strong>Añadir al Dock</strong>. Firefox para ordenador no permite instalar aplicaciones web.':
    'Firefox and Safari on a Mac: Safari 17 or later, <strong>File</strong> menu → <strong>Add to Dock</strong>. Firefox for desktop does not allow installing web apps.',
  'iPhone y iPad (Safari)':
    'iPhone and iPad (Safari)',
  'Abre <strong>developingprogress.github.io/salarios-es</strong> en <strong>Safari</strong>. Desde iOS 16.4 también funciona en Chrome, Edge y Firefox para iPhone.':
    'Open <strong>developingprogress.github.io/salarios-es</strong> in <strong>Safari</strong>. From iOS 16.4 on, it also works in Chrome, Edge and Firefox for iPhone.',
  'Toca el botón <strong>Compartir</strong> (el cuadrado con una flecha hacia arriba): abajo en el iPhone, arriba a la derecha en el iPad. Si no lo ves, toca primero <strong>⋯</strong> en la barra de direcciones.':
    'Tap the <strong>Share</strong> button (the square with an upward arrow): at the bottom on iPhone, at the top right on iPad. If you do not see it, tap <strong>⋯</strong> in the address bar first.',
  'Desliza hacia abajo y elige <strong>Añadir a pantalla de inicio</strong>. Si no aparece, toca <strong>Editar acciones</strong> al final de la lista y actívalo.':
    'Scroll down and choose <strong>Add to Home Screen</strong>. If it is not there, tap <strong>Edit Actions</strong> at the end of the list and turn it on.',
  'Deja activado <strong>Abrir como app web</strong> (si aparece) y toca <strong>Añadir</strong>.':
    'Leave <strong>Open as Web App</strong> on (if it appears) and tap <strong>Add</strong>.',
  'Si abriste el enlace desde LinkedIn, WhatsApp, Instagram u otra aplicación, primero ábrelo en el navegador (menú <strong>⋮</strong> o <strong>⋯</strong> → <strong>Abrir en el navegador</strong>): los navegadores integrados en otras aplicaciones no permiten instalarla. Para quitarla, mantén pulsado el icono y elige <strong>Desinstalar</strong> o <strong>Eliminar app</strong>.':
    'If you opened the link from LinkedIn, WhatsApp, Instagram or another app, open it in your browser first (<strong>⋮</strong> or <strong>⋯</strong> menu → <strong>Open in browser</strong>): browsers built into other apps do not allow installation. To remove the app, press and hold its icon and choose <strong>Uninstall</strong> or <strong>Delete App</strong>.',
  'Cerrar':
    'Close',
  'Bienvenida · Qué es Salario Claro':
    'Welcome · What Salario Claro is',
  'Una oferta de empleo sin salario ya no es legal en España':
    'A job ad without pay is no longer legal in Spain',
  'Desde el <strong>19 de noviembre de 2026</strong>, toda oferta de empleo en España debe indicar la <strong>retribución inicial</strong> del puesto. Aun así, gran parte de las ofertas de LinkedIn siguen sin decir cuánto se paga. Esta web recoge las denuncias que hacemos a LinkedIn por esas ofertas y sigue lo que LinkedIn decide en cada caso.':
    'Since <strong>19 November 2026</strong>, every job offer in Spain must state the <strong>starting pay</strong> for the position. Even so, many job ads on LinkedIn still do not say what the job pays. This site collects the reports we send to LinkedIn about those ads and tracks what LinkedIn decides in each case.',
  '1. La norma europea: Directiva (UE) 2023/970':
    '1. EU law: Directive (EU) 2023/970',
  'La <a href="https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32023L0970" target="_blank" rel="noopener">Directiva (UE) 2023/970</a>, de 10 de mayo de 2023, refuerza la igualdad de retribución entre hombres y mujeres mediante la transparencia retributiva. Su <strong>artículo 5</strong> («Transparencia retributiva antes del empleo») establece:':
    '<a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023L0970" target="_blank" rel="noopener">Directive (EU) 2023/970</a> of 10 May 2023 strengthens the application of the principle of equal pay for men and women through pay transparency. Its <strong>Article 5</strong> (“Pay transparency prior to employment”) provides:',
  '<strong>Art. 5.1:</strong> quien solicita un empleo tiene derecho a recibir del futuro empleador información sobre la <strong>retribución inicial o su banda</strong>, basada en criterios objetivos y neutros en cuanto al género, y, en su caso, sobre el convenio colectivo aplicable. Debe darse de forma que permita una negociación informada y transparente, <strong>por ejemplo en el anuncio de vacante publicado</strong>, antes de la entrevista o de otro modo.':
    '<strong>Art. 5(1):</strong> applicants for employment have the right to receive from the prospective employer information about the <strong>initial pay or its range</strong>, based on objective, gender-neutral criteria, and, where applicable, the relevant provisions of the collective agreement. It must be given in a way that ensures an informed and transparent pay negotiation, <strong>such as in a published job vacancy notice</strong>, prior to the job interview or otherwise.',
  '<strong>Art. 5.2:</strong> el empleador no puede preguntar a los candidatos por su historial retributivo.':
    '<strong>Art. 5(2):</strong> employers may not ask applicants about their pay history.',
  '<strong>Art. 5.3:</strong> los anuncios de vacantes y las denominaciones de los puestos deben ser neutros en cuanto al género.':
    '<strong>Art. 5(3):</strong> job vacancy notices and job titles must be gender-neutral.',
  '<strong>Art. 34:</strong> los Estados miembros tenían que aplicarla antes del <strong>7 de junio de 2026</strong>.':
    '<strong>Art. 34:</strong> Member States had to transpose the Directive by <strong>7 June 2026</strong>.',
  'Una directiva obliga a los Estados, no directamente a las empresas: por eso lo decisivo en España es la norma que la incorpora.':
    'A directive binds Member States, not companies directly, so what is decisive in Spain is the national law that transposes it.',
  '2. La norma española: Real Decreto-ley 39/2026':
    '2. Spanish law: Royal Decree-law 39/2026',
  'El <a href="https://www.boe.es/eli/es/rdl/2026/11/17/39" target="_blank" rel="noopener">Real Decreto-ley 39/2026, de 17 de noviembre</a> (BOE núm. 287, de 18 de noviembre), incorpora la directiva y modifica, entre otras, la Ley de Empleo, el Estatuto de los Trabajadores (incluido su art. 28, igualdad de remuneración), el Real Decreto 902/2020 de igualdad retributiva y la Ley de Infracciones y Sanciones en el Orden Social (LISOS).':
    '<a href="https://www.boe.es/eli/es/rdl/2026/11/17/39" target="_blank" rel="noopener">Real Decreto-ley 39/2026 of 17 November</a> (Spanish Official Gazette, BOE no. 287, 18 November 2026) transposes the Directive and amends, among others, the Employment Act, the Workers\' Statute (including its Art. 28 on equal pay), Royal Decree 902/2020 on equal pay and the Act on Labour and Social Security Infringements and Penalties (LISOS).',
  '<strong>Nueva letra g) del art. 5 de la <a href="https://www.boe.es/buscar/act.php?id=BOE-A-2023-5365" target="_blank" rel="noopener">Ley 3/2023, de Empleo</a>:</strong> principio de transparencia retributiva antes del empleo. Las <strong>ofertas de empleo deben informar de la retribución inicial del puesto</strong>, basada en criterios objetivos y neutros en cuanto al género, y del convenio colectivo aplicable. Ni las empresas ni las agencias o intermediarios pueden preguntar por el salario actual o anterior, y anuncios y denominaciones deben ser neutros y accesibles.':
    '<strong>New letter (g) of Art. 5 of <a href="https://www.boe.es/buscar/act.php?id=BOE-A-2023-5365" target="_blank" rel="noopener">Employment Act 3/2023</a>:</strong> principle of pay transparency before employment. <strong>Job offers must state the starting pay for the position</strong>, based on objective, gender-neutral criteria, and the applicable collective agreement. Neither companies nor recruitment agencies or intermediaries may ask about current or previous pay, and ads and job titles must be neutral and accessible.',
  '<strong>A quién se aplica:</strong> a todas las ofertas para trabajar en España, sin excepción por tamaño de empresa, y también al empleo público según sus normas.':
    '<strong>Scope:</strong> all offers for jobs in Spain, with no exemption based on company size, and public-sector employment under its own rules.',
  '<strong>Desde cuándo:</strong> en vigor desde el <strong>19 de noviembre de 2026</strong>. Como todo real decreto-ley, debía convalidarlo el Congreso en 30 días: lo hizo el 26 de noviembre (<a href="https://www.boe.es/boe/dias/2026/11/28/pdfs/BOE-A-2026-25022.pdf" target="_blank" rel="noopener">BOE de 28 de noviembre</a>).':
    '<strong>In force:</strong> since <strong>19 November 2026</strong>. Like every royal decree-law, it had to be ratified by the Spanish Congress within 30 days; this happened on 26 November (<a href="https://www.boe.es/boe/dias/2026/11/28/pdfs/BOE-A-2026-25022.pdf" target="_blank" rel="noopener">BOE of 28 November</a>).',
  '<strong>Sanciones (<a href="https://www.boe.es/buscar/act.php?id=BOE-A-2000-15060" target="_blank" rel="noopener">LISOS</a>):</strong> no facilitar a quien solicita un empleo, antes del contrato, la información exigida es <strong>infracción grave</strong> (art. 15.1): de <strong>751 a 7.500 €</strong>. Pedir datos prohibidos o fijar condiciones discriminatorias en el acceso al empleo es <strong>muy grave</strong> (art. 16.1.c): de 7.501 a <strong>225.018 €</strong>.':
    '<strong>Penalties (<a href="https://www.boe.es/buscar/act.php?id=BOE-A-2000-15060" target="_blank" rel="noopener">LISOS</a>):</strong> failing to give job applicants, before the contract, the information required by law is a <strong>serious infringement</strong> (Art. 15(1)): <strong>€751 to €7,500</strong>. Asking for prohibited data or setting discriminatory conditions for access to employment is a <strong>very serious infringement</strong> (Art. 16(1)(c)): €7,501 to <strong>€225,018</strong>.',
  'La ley española habla de «retribución inicial»; la directiva admite indicarla como cifra o como banda. En cualquier caso tiene que ser una cantidad concreta: «salario competitivo», «según valía» o «a negociar» no informan de la retribución.':
    'Spanish law refers to “starting pay”; the Directive allows it to be given as an amount or as a range. Either way it must be a concrete figure: “competitive salary”, “depending on experience” or “negotiable” do not inform about pay.',
  '3. Por qué se denuncia a LinkedIn: la Ley de Servicios Digitales':
    '3. Why the ads are reported to LinkedIn: the Digital Services Act',
  'El <a href="https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32022R2065" target="_blank" rel="noopener">Reglamento (UE) 2022/2065 de Servicios Digitales (DSA)</a> se aplica directamente en toda la UE:':
    '<a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32022R2065" target="_blank" rel="noopener">Regulation (EU) 2022/2065, the Digital Services Act (DSA)</a>, applies directly throughout the EU:',
  '<strong>Art. 3.h:</strong> es <em>contenido ilícito</em> toda información que no cumpla el Derecho de la Unión o de un Estado miembro. Una oferta para trabajar en España publicada sin retribución inicial incumple el art. 5.g de la Ley de Empleo.':
    '<strong>Art. 3(h):</strong> “illegal content” means any information that is not in compliance with Union law or the law of any Member State. A job ad for work in Spain published without the starting pay breaches Art. 5(g) of the Spanish Employment Act.',
  '<strong>Art. 6:</strong> LinkedIn no responde de lo que publican otros mientras no tenga conocimiento efectivo de la ilicitud; si lo tiene y no actúa con prontitud, pierde esa exención.':
    '<strong>Art. 6:</strong> LinkedIn is not liable for content posted by others as long as it has no actual knowledge of its illegality; once it has, it must act expeditiously or it loses that exemption.',
  '<strong>Art. 16:</strong> debe ofrecer un mecanismo para notificar contenido ilícito. Una notificación precisa y fundamentada le da ese <strong>conocimiento efectivo</strong> (art. 16.3), y debe tratarla de manera oportuna, diligente, no arbitraria y objetiva (art. 16.6).':
    '<strong>Art. 16:</strong> LinkedIn must provide a notice and action mechanism for illegal content. A sufficiently precise and substantiated notice gives it <strong>actual knowledge</strong> (Art. 16(3)), and it must process notices in a timely, diligent, non-arbitrary and objective manner (Art. 16(6)).',
  '<strong>Art. 17:</strong> si retira o restringe la oferta, debe explicar los motivos; y a quien notificó le comunica su decisión (art. 16.5).':
    '<strong>Art. 17:</strong> if it removes or restricts the ad, it must give a statement of reasons; the person who sent the notice is informed of the decision (Art. 16(5)).',
  '<strong>Arts. 20 y 21:</strong> contra la decisión cabe reclamación interna en LinkedIn (durante 6 meses) y después un órgano certificado de resolución extrajudicial de litigios.':
    '<strong>Arts. 20 and 21:</strong> decisions can be challenged through LinkedIn\'s internal complaint-handling system (within 6 months) and then before a certified out-of-court dispute settlement body.',
  '<strong>Art. 53:</strong> si LinkedIn no cumple, se puede reclamar ante el coordinador de servicios digitales; en España es la <a href="https://www.cnmc.es/prensa/coordinador-servicios-digitales-20240124" target="_blank" rel="noopener">CNMC</a>.':
    '<strong>Art. 53:</strong> complaints about non-compliance can be lodged with the Digital Services Coordinator; in Spain this is the <a href="https://www.cnmc.es/prensa/coordinador-servicios-digitales-20240124" target="_blank" rel="noopener">CNMC</a>.',
  'LinkedIn está <a href="https://digital-strategy.ec.europa.eu/en/policies/list-designated-vlops-and-vloses" target="_blank" rel="noopener">designada desde abril de 2023</a> como plataforma en línea de muy gran tamaño, con supervisión reforzada de la Comisión Europea.':
    'LinkedIn has been <a href="https://digital-strategy.ec.europa.eu/en/policies/list-designated-vlops-and-vloses" target="_blank" rel="noopener">designated since April 2023</a> as a very large online platform, under enhanced supervision by the European Commission.',
  'Quien incumple la Ley de Empleo es la empresa que ofrece el puesto, no LinkedIn. La denuncia a LinkedIn sirve para que la oferta se corrija o se retire, y deja constancia pública. La sanción a la empresa corresponde a la Inspección de Trabajo, ante la que también se puede <a href="https://www.mites.gob.es/itss/web/en/Atencion_al_Ciudadano/COMO_DENUNCIAR_NEW.html" target="_blank" rel="noopener">presentar denuncia</a>.':
    'It is the employer offering the job, not LinkedIn, that breaches the Employment Act. Reporting to LinkedIn aims to have the ad corrected or removed and leaves a public record. Fining the employer is for the Spanish Labour Inspectorate, to which complaints can also be <a href="https://www.mites.gob.es/itss/web/en/Atencion_al_Ciudadano/COMO_DENUNCIAR_NEW.html" target="_blank" rel="noopener">submitted</a>.',
  '4. Cómo funciona esta campaña':
    '4. How this campaign works',
  'Encuentras en LinkedIn una oferta dirigida a España sin salario.':
    'You find a LinkedIn job ad aimed at Spain that does not state the pay.',
  'La denuncias con el formulario de contenido ilícito de LinkedIn, <a href="#manual" data-close>manualmente</a> o <a href="#instrucciones" data-close>con el script de Tampermonkey</a>, poniendo el correo <code>salarios.es.rangos@gmail.com</code>.':
    'You report it with LinkedIn’s illegal-content form, <a href="#manual" data-close>manually</a> or <a href="#instrucciones" data-close>with the Tampermonkey script</a>, entering the email <code>salarios.es.rangos@gmail.com</code>.',
  'LinkedIn confirma la denuncia en ese correo. A partir de ahí, la oferta aparece sola en la <a href="#denunciadas" data-close>lista pública</a>, con el número de caso, las fechas y la decisión de LinkedIn.':
    'LinkedIn confirms the report to that email. From then on, the ad appears automatically in the <a href="#denunciadas" data-close>public list</a>, with the case number, the dates and LinkedIn’s decision.',
  'Con 👍/👎 la comunidad corrige errores: las ofertas que sí indican el salario se ocultan.':
    'The community corrects mistakes with 👍/👎: ads that do state the pay are hidden.',
  'No se publica nada sobre quien denuncia. El objetivo no es castigar a nadie, sino que la norma se cumpla y que cada persona sepa cuánto se paga antes de presentarse.':
    'Nothing is published about the people who report. The aim is not to punish anyone, but to have the law followed and to let everyone know what a job pays before they apply.',
  'Esto es información divulgativa, no asesoramiento jurídico. Que una denuncia aparezca en la lista no significa que LinkedIn ni ninguna autoridad haya declarado ilegal la oferta. Al pulsar «¡Me uno!» solo se cuenta el clic, con un identificador aleatorio: sin nombre, sin IP y sin cookies de terceros. Las citas de artículos resumen el texto oficial; en caso de duda, prevalece el BOE o el DOUE.':
    'This is general information, not legal advice. A report appearing in the list does not mean that LinkedIn or any authority has found the ad illegal. Clicking “I’m in!” only counts the click, with a random identifier: no name, no IP address and no third-party cookies. The article summaries paraphrase the official texts; in case of doubt, the BOE or the Official Journal of the EU prevails.',
  'Fuentes':
    'Sources',
  '<a href="https://eur-lex.europa.eu/legal-content/ES/TXT/?uri=CELEX:32023L0970" target="_blank" rel="noopener">Directiva (UE) 2023/970</a>, de transparencia retributiva (DOUE L 132, 17.5.2023).':
    '<a href="https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023L0970" target="_blank" rel="noopener">Directive (EU) 2023/970</a> on pay transparency (OJ L 132, 17.5.2023).',
  '<a href="https://www.boe.es/eli/es/rdl/2026/11/17/39" target="_blank" rel="noopener">Real Decreto-ley 39/2026, de 17 de noviembre</a> (BOE núm. 287, 18.11.2026).':
    '<a href="https://www.boe.es/eli/es/rdl/2026/11/17/39" target="_blank" rel="noopener">Real Decreto-ley 39/2026 of 17 November</a> (BOE no. 287, 18.11.2026), in Spanish.',
  '<a href="https://www.boe.es/boe/dias/2026/11/28/pdfs/BOE-A-2026-25022.pdf" target="_blank" rel="noopener">Resolución de convalidación del Real Decreto-ley 39/2026</a> (BOE 28.11.2026).':
    '<a href="https://www.boe.es/boe/dias/2026/11/28/pdfs/BOE-A-2026-25022.pdf" target="_blank" rel="noopener">Resolution ratifying Real Decreto-ley 39/2026</a> (BOE 28.11.2026), in Spanish.',
  '<a href="https://www.boe.es/buscar/act.php?id=BOE-A-2023-5365" target="_blank" rel="noopener">Ley 3/2023, de 28 de febrero, de Empleo</a> (texto consolidado).':
    '<a href="https://www.boe.es/buscar/act.php?id=BOE-A-2023-5365" target="_blank" rel="noopener">Ley 3/2023 de Empleo (Employment Act)</a>, consolidated text, in Spanish.',
  '<a href="https://www.boe.es/buscar/act.php?id=BOE-A-2000-15060" target="_blank" rel="noopener">Ley sobre Infracciones y Sanciones en el Orden Social (RDLeg. 5/2000)</a> (texto consolidado).':
    '<a href="https://www.boe.es/buscar/act.php?id=BOE-A-2000-15060" target="_blank" rel="noopener">LISOS (RDLeg. 5/2000), Act on Labour and Social Security Infringements and Penalties</a>, consolidated text, in Spanish.',
  'Reglamento (UE) 2022/2065, de Servicios Digitales':
    'Regulation (EU) 2022/2065, Digital Services Act',
  'Lista de plataformas de muy gran tamaño de la Comisión Europea':
    'European Commission list of designated very large online platforms',
  'La CNMC, coordinador de servicios digitales de España':
    'CNMC, Spain’s Digital Services Coordinator (in Spanish)',
  'Inspección de Trabajo: cómo presentar una denuncia':
    'Spanish Labour Inspectorate: how to file a complaint',
  'Ver las ofertas denunciadas':
    'See the reported job ads',
  '¿Te unes?':
    'Will you join?',
  'Cuantas más personas denuncien, antes se cumplirá la norma. Pulsa el botón para sumarte a la campaña: no hace falta registrarse ni dar ningún dato.':
    'The more people report, the sooner the law will be followed. Click the button to join the campaign: there is no need to sign up or give any details.',
  '✊ ¡Me uno!':
    '✊ I’m in!',
  '✊ <strong>¡Gracias por unirte!</strong> El siguiente paso: <a href="#manual" data-close>denuncia tu primera oferta</a> (2 minutos, desde el móvil o el ordenador).':
    '✊ <strong>Thank you for joining!</strong> Next step: <a href="#manual" data-close>report your first job ad</a> (2 minutes, from your phone or computer).',
  'Adaptación española de <a href="https://github.com/raizer88/fai-impazzire-hr">fai-impazzire-hr</a> (licencia MIT). <a href="#historial">Historial de cambios del script</a>.':
    'Spanish adaptation of <a href="https://github.com/raizer88/fai-impazzire-hr">fai-impazzire-hr</a> (MIT licence). <a href="#historial">Script version history</a>.',
  'Correspondencia de la denuncia · Salario Claro':
    'Report correspondence · Salario Claro',
  '← Ofertas denunciadas':
    '← Reported job ads',
  'Correspondencia de la denuncia':
    'Report correspondence',
  'Correspondencia con LinkedIn':
    'Correspondence with LinkedIn',
  'Correos tal como los recibe <code>salarios.es.rangos@gmail.com</code>, con los datos personales ocultos: nombres de quien denuncia, direcciones de correo, teléfonos y enlaces privados aparecen como <em>[denunciante]</em>, <em>[correo]</em>, <em>[teléfono]</em> o <em>[enlace]</em>. El estado se deduce del texto de los correos de LinkedIn.':
    'Emails as received by <code>salarios.es.rangos@gmail.com</code>, mostly in Spanish, with personal data hidden: names of the people who report, email addresses, phone numbers and private links appear as <em>[denunciante]</em> (reporter), <em>[correo]</em> (email), <em>[teléfono]</em> (phone) or <em>[enlace]</em> (link). The status is derived from the text of LinkedIn’s emails.',
  'Copia archivada de la oferta · Salario Claro':
    'Archived copy of the job ad · Salario Claro',
  'Copia archivada de la oferta':
    'Archived copy of the job ad',
  'Captura de pantalla al denunciar':
    'Screenshot taken when reporting',
  'Archivo original tal como se guardó: su SHA-256 tiene que coincidir con el de arriba (por ejemplo, <code>sha256sum</code> en Linux o <code>shasum -a 256</code> en Mac).':
    'Original file exactly as it was saved: its SHA-256 has to match the one above (for example, <code>sha256sum</code> on Linux or <code>shasum -a 256</code> on a Mac).',
  'Descripción de la oferta':
    'Job description',
  'Versión posterior, con salario':
    'Later version, with pay',
  'La oferta no indicaba el salario en la copia de arriba y después se editó para añadirlo. Esta versión se copió de la página pública de LinkedIn al detectar el cambio, que pudo hacerse antes.':
    'The ad did not state the pay in the copy above and was later edited to add it. This version was copied from LinkedIn’s public page when the change was detected; the change itself may have been made earlier.',
  'Descripción completa de esta versión':
    'Full description in this version',
  'Copia del texto de la oferta guardada al denunciarla, para que siga disponible aunque la empresa o LinkedIn la borren. No incluye nada de quien la denunció. El enlace a LinkedIn puede dejar de funcionar; esta copia no. Si hay captura de pantalla, se puede descargar el archivo; su huella SHA-256 permite comprobar que es exactamente la imagen que se guardó ese día. Algunas capturas antiguas se publican editadas, con las personas tapadas; su original se conserva en privado. En la captura no aparece ninguna persona: se quitan quien denunció, los reclutadores, quien publicó la oferta, los contactos y todas las fotos.':
    'Copy of the ad’s text saved when it was reported, in its original language, so that it stays available even if the company or LinkedIn deletes it. It includes nothing about the person who reported it. The LinkedIn link may stop working; this copy will not. If there is a screenshot, the file can be downloaded; its SHA-256 fingerprint makes it possible to check that it is exactly the image saved that day. Some older screenshots are published in an edited version, with people covered; the originals are kept private. No person appears in the screenshot: the reporter, recruiters, whoever posted the ad, contacts and all photos are removed.',
  'Avisar a la Inspección de Trabajo · Salario Claro':
    'Tell the Labour Inspectorate · Salario Claro',
  'Avisar a la Inspección de Trabajo':
    'Tell the Labour Inspectorate',
  'La empresa añadió el salario después de la denuncia. El texto de abajo ya lo dice.':
    'The company added the pay after the report. The text below already says so.',
  'Esta oferta está en duda: hay más votos 👎 que 👍. Comprueba en la copia archivada que de verdad no indica el salario.':
    'This ad is disputed: it has more 👎 than 👍 votes. Check in the archived copy that it really does not state the pay.',
  'El <a href="https://oeitss.mites.gob.es/buzonitss/" target="_blank" rel="noopener">Buzón de la Inspección</a> es anónimo: el formulario no pide tus datos. Ábrelo, copia aquí cada dato y pégalo allí. Nada se envía desde esta página.':
    'The <a href="https://oeitss.mites.gob.es/buzonitss/" target="_blank" rel="noopener">Inspectorate’s mailbox</a> is anonymous: the form does not ask for your details. Open it, copy each item here and paste it there. Nothing is sent from this page. The form is in Spanish, so the field names and the text below are too.',
  'Abrir el formulario de la Inspección ↗':
    'Open the Inspectorate’s form ↗',
  '1. Empresa y lugar de trabajo':
    '1. Company and workplace',
  '2. Irregularidad':
    '2. Irregularity',
  'Marca solo <strong>«Otros (Detallar en la descripción de los hechos)»</strong>. El formulario no tiene una casilla para las ofertas sin salario.':
    'Tick only <strong>“Otros (Detallar en la descripción de los hechos)”</strong> (other, explained in the description). The form has no box for job ads without pay.',
  '3. Descripción de los hechos':
    '3. Description of the facts',
  'Copiar la descripción':
    'Copy the description',
  '<strong>Antes de enviarlo:</strong> comprueba que la oferta de verdad no indica el salario y que los datos de la empresa son correctos. La ubicación y el sector salen de LinkedIn y pueden no coincidir con el centro de trabajo. Como el buzón es anónimo, no recibirás respuesta. Si quieres ser parte del procedimiento, hay que <a href="https://www.mites.gob.es/itss/web/en/Atencion_al_Ciudadano/COMO_DENUNCIAR_NEW.html" target="_blank" rel="noopener">presentar una denuncia</a> con tus datos.':
    '<strong>Before you send it:</strong> check that the ad really does not state the pay and that the company details are correct. The location and industry come from LinkedIn and may not match the actual workplace. As the mailbox is anonymous, you will not get a reply. To be a party to the procedure you have to <a href="https://www.mites.gob.es/itss/web/en/Atencion_al_Ciudadano/COMO_DENUNCIAR_NEW.html" target="_blank" rel="noopener">file a complaint</a> with your details.',
  '<strong>Inspección de Trabajo:</strong> «Avisar a la Inspección» prepara los datos de la oferta para copiarlos en su buzón anónimo. LinkedIn puede retirar la oferta; sancionar a la empresa solo puede hacerlo la Inspección.':
    '<strong>Labour Inspectorate:</strong> “Tell the Inspectorate” prepares the ad’s details for you to copy into its anonymous mailbox. LinkedIn can remove the ad; only the Inspectorate can fine the company.',
  '⚠️ Datos sin verificar: la razón social y la dirección se han buscado automáticamente (<a id="addr-source" target="_blank" rel="noopener nofollow">fuente</a>) y pueden estar anticuadas o ser de otra empresa del grupo. Compruébalas antes de enviar el formulario.':
    '⚠️ Unverified details: the registered name and address were looked up automatically (<a id="addr-source" target="_blank" rel="noopener nofollow">source</a>) and may be out of date or belong to another company in the group. Check them before you send the form.',
};
