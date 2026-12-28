// ==UserScript==
// @name         LinkedIn – Denunciar oferta sin salario (España)
// @namespace    linkedin-denunciar-oferta-es
// @version      2.8.4-es.1
// @description  Botón en la fila "Solicitar / Guardar" de la oferta: abre "Denunciar empleo", elige "Contenido ilegal" y rellena el formulario para España. Se detiene ANTES de enviar.
// @author       raizer88 (original); adaptación para España
// @match        *://*.linkedin.com/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_addStyle
// @grant        GM_registerMenuCommand
// @grant        GM_xmlhttpRequest
// @grant        GM.xmlHttpRequest
// @connect      script.google.com
// @connect      script.googleusercontent.com
// @connect      developingprogress.github.io
// @require      https://developingprogress.github.io/salarios-es/vendor/html2canvas-1.4.1-tt.min.js#sha256=a13746946f31210134bd54ab983a2c59c2e8eedebc2f3c72511987bb99744b06
// @license      MIT
// @noframes
// ==/UserScript==

/*
 * Adaptación para España de https://github.com/raizer88/fai-impazzire-hr
 * (licencia MIT, (c) raizer88). Cambios: país = España, mensaje por defecto
 * basado en el RDL 39/2026, interfaz en español y textos de LinkedIn en
 * español además de inglés e italiano. Sin updateURL para que Tampermonkey
 * no lo sustituya por la versión italiana. Los comentarios de abajo son
 * del original (italiano).
 */

/*
 * Come funziona
 * -------------
 * Lo script viene caricato su TUTTE le pagine linkedin.com (serve perché
 * LinkedIn è una SPA: navigando da /feed o da un'altra pagina a un annuncio
 * il documento non viene ricaricato e Tampermonkey non inietta gli script su
 * un cambio di URL "pushState"). L'interfaccia (pulsante e pannello) viene
 * creata solo sulle pagine /jobs/* (dettaglio /jobs/view/<id> e vista elenco
 * /jobs/search-results/ con un annuncio selezionato):
 *  1. aggiunge un pulsante "⚑ Segnala (auto)" nella riga dei pulsanti
 *     "Candidati" / "Salva" (se quella riga non si trova, ripiega accanto
 *     al pulsante ⋯);
 *  2. al clic: apre il menu ⋯ (se non è già aperto), sceglie "Segnala offerta
 *     di lavoro", poi "Contenuto illegale", poi "Avanti";
 *  3. nel modulo compila: Paese = Italia, categoria = Altro, dettagli =
 *     messaggio configurato, email = email configurata, e spunta SOLO la
 *     casella finale di conferma ("…la mia segnalazione è accurata e
 *     completa"). La casella "segnalatore attendibile DSA" NON viene toccata;
 *  4. SI FERMA: l'invio ("Invia segnalazione") lo clicchi tu dopo un controllo.
 *
 * Se un tentativo precedente ha lasciato un dialog aperto, il clic successivo
 * lo chiude (pulsante X o dialog.close()) e riparte da capo.
 *
 * Pannello di configurazione: pulsante "⚙ Config segnalazione" in basso a
 * SINISTRA (o voce nel menu di Tampermonkey). Messaggio ed email sono salvati
 * con GM_setValue/GM_getValue, cioè restano nello storage di Tampermonkey su
 * questo browser. Versione ES: l'email è fissa (salarios.es.rangos@gmail.com, costante
 * REPORT_EMAIL) e non viene salvata. Se hai attivato la sincronizzazione di Tampermonkey i valori
 * possono essere sincronizzati tra i tuoi dispositivi.
 *
 * Gli elementi vengono cercati per testo visibile / aria-label (italiano, con
 * ripiego inglese), non per classi CSS: le classi di LinkedIn cambiano
 * spesso, i testi molto meno. Se un passaggio non trova un elemento, lo
 * script si ferma, lascia il dialog com'è e scrive il motivo nel pannello.
 *
 * Stato: agganci (⋯, dialog, campi) verificati sugli HTML salvati della
 * pagina (14/12/2026); il flusso completo non è ancora stato eseguito dal
 * vivo. Se un passaggio si ferma, guarda il messaggio nel pannello/toast.
 *
 * Cronologia:
 *  v2.8.4-es — captura en la página de la oferta (/jobs/view/): vuelve a
 *           incluir la cabecera (título, empresa, botones) aunque debajo haya
 *           «Ofertas similares» con enlaces a otras ofertas.
 *  v2.8.3-es — captura sin personas: quita los bloques «Personas con las que
 *           puedes contactar», «Conoce al equipo de contratación», los
 *           contactos de tu red y cualquier enlace a un perfil, y todos los
 *           iconos y fotos de la cabecera.
 *  v2.8.1-es — se ve que el script trabaja: botón gris con "Denunciando…" y
 *           círculo girando hasta que termina (también si LinkedIn redibuja la
 *           fila) y aviso fijo con el paso actual, pintado antes de la captura.
 *  v2.7.0-es — la captura ya no es privada: cuando LinkedIn confirma la
 *           denuncia se publica el archivo original en la web (antes, solo
 *           su SHA-256). Por eso la franja al pie ya no muestra navegador,
 *           ventana, hora local ni zona horaria (solo la hora UTC).
 *  v2.6.1-es — tras la copia y la captura vuelve a lo alto de la oferta antes
 *           de abrir el menú ⋯ (LinkedIn solo deja denunciar desde ahí).
 *           Captura: solo cabecera + descripción, etiquetas y botones
 *           legibles, sin la publicidad de Premium.
 *  v2.6.0-es — aviso de versión nueva en las páginas de empleo: lee
 *           novedades.json de la web del proyecto (cada 6 horas como máximo),
 *           muestra los cambios desde la versión instalada y enlaza a la guía
 *           para actualizar. No se actualiza solo.
 *  v2.5.1-es — captura: incluye la cabecera de la oferta también en la vista
 *           de resultados y en el móvil (se busca el enlace a la oferta y los
 *           botones, no solo el título de la pestaña) y ya no corta la última
 *           línea (sin cajas con scroll en la copia, altura del contenido).
 *  v2.5.0-es — captura de pantalla del panel de la oferta (html2canvas) con
 *           una franja de datos al pie (enlace, fecha UTC y local, navegador,
 *           SHA-256 del texto). Oculta fotos, avisos personalizados y el nombre
 *           de quien denuncia. Se guarda en privado; en la web, solo el SHA-256.
 *  v2.4.0-es — archivo: al pulsar el botón copia la oferta (puesto, empresa,
 *           ubicación, salario visible y descripción completa) y, una vez
 *           rellenado el formulario, la envía a la aplicación de Apps Script
 *           del proyecto (GM_xmlhttpRequest a script.google.com). Se publica
 *           en la web solo cuando LinkedIn confirma la denuncia por correo.
 *  v2.1.3 — @match esteso a tutto linkedin.com perché LinkedIn è una SPA:
 *           partendo da /feed o simili e navigando a un annuncio, con il
 *           match ristretto a /jobs/* lo script non veniva più iniettato.
 *           Pulsante e pannello restano creati solo sulle pagine /jobs/*.
 *  v2.1.2 — niente più innerHTML: LinkedIn impone i Trusted Types e
 *           l'assegnazione bloccava lo script prima di inserire il pulsante.
 *           Un errore nel primo inserimento non ferma più l'avvio.
 *  v2.1.1 — ancore basate sul pulsante "Salva" (sempre presente) invece che
 *           su "Candidati": risolveva il caso degli annunci con "Candidatura
 *           semplice" (Easy Apply), dove il pulsante non compariva. Aggiunto
 *           anche il riconoscimento di "Candidatura semplice"/"Easy Apply" e
 *           il riposizionamento se il pulsante resta in una riga vecchia.
 *  v2.1.0 — supporto alla vista elenco (/jobs/search-results/): @match
 *           esteso a /jobs/* e isJobsPage() al posto del solo /jobs/view/;
 *           il pulsante compare nel pannello dell'annuncio selezionato,
 *           nella riga Candidati / Salva (nessun pulsante sulle card).
 *  v2.0.1 — pulsante spostato dalla testata (accanto al ⋯) alla riga dei
 *           pulsanti "Candidati" / "Salva", allineato con loro.
 *  v2.0.0 — prima versione provata dal vivo dall'utente: nessuna modifica
 *           funzionale rispetto alla 0.5.0 (solo il numero di versione per
 *           corrispondere alla release GitHub v2).
 *  v0.5.0 — waitFor riporta l'ultimo errore; chiusura automatica di un dialog
 *           già aperto e ripresa pulita; verifiche sui campi compilati invece
 *           di sleep ciechi; doppio click evitato sulla conferma; selettori
 *           bilingui; CSS ripulito e reso valido; metadati aggiornati
 *           (updateURL/downloadURL/license); toast accessibile; stile
 *           reiniettato se rimosso; commento pannello aggiornato.
 *  v0.4.0 — dal DOM reale: il ⋯ ha aria-label "Altre opzioni" (il titolo
 *           annuncio è un <p>, niente <h1>: ancore su pulsante "Candidati" e
 *           titolo da document.title); dialog cercato anche come <dialog>
 *           nativo; campi del modulo presi anche per aria-label (select
 *           native, checkbox di conferma).
 *  v0.3.0 — apertura/chiusura del pannello (e del toast) via display inline
 *           esplicito invece dell'attributo hidden: il CSS della pagina lo
 *           scavalcava e "Chiudi" non chiudeva.
 *  v0.2.0 — pannello di configurazione: stili inline su ogni elemento (il
 *           foglio CSS veniva ostacolato dalla pagina) e pulsante/pannello
 *           spostati in basso a SINISTRA (il dock "Messaggistica" copriva il
 *           pulsante in basso a destra).
 */

(function () {
  'use strict';

  // ----------------------------- configurazione -----------------------------
  const DEFAULT_MESSAGE =
    "Esta oferta está dirigida a España y no muestra el rango salarial ni la retribución inicial. Desde el 19 de noviembre de 2026, el Real Decreto-ley 39/2026 (que modifica el art. 5.g de la Ley 3/2023, de Empleo y el art. 28 del Estatuto de los Trabajadores) exige transparencia salarial previa al empleo en España. Solicito su revisión por posible contenido ilegal en España.";
  // Mensaje por defecto de la versión anterior: si alguien lo tiene guardado
  // tal cual en Tampermonkey, se sustituye por el nuevo.
  const OLD_DEFAULT_MESSAGE =
    "Esta oferta de empleo no indica la retribución inicial del puesto. Desde el 19 de noviembre de 2026, el Real Decreto-ley 39/2026, de 17 de noviembre, que transpone la Directiva (UE) 2023/970 sobre transparencia retributiva, obliga a que las ofertas de empleo incluyan la retribución inicial del puesto (artículo 5, letra g, de la Ley 3/2023, de 28 de febrero, de Empleo).";
  // Correo fijo que se pone siempre en el campo de correo del formulario.
  const REPORT_EMAIL = 'salarios.es.rangos@gmail.com';
  const STORE = { message: 'liDenunciaES.msg', history: 'liDenunciaES.history', news: 'liDenunciaES.news', newsSnooze: 'liDenunciaES.newsSnooze' };
  const MAX_ATTEMPTS = 5;          // intentos antes de mostrar el error
  const MIN_GAP_MS = 10 * 1000;    // espera mínima entre dos denuncias
  const BTN_ID = 'tm-li-denuncia-es-btn';
  const WRAP_ID = 'tm-li-segnala-wrap';
  const FAB_ID = 'tm-li-segnala-fab';
  const PANEL_ID = 'tm-li-segnala-panel';
  const TOAST_ID = 'tm-li-segnala-toast';
  const NEWS_ID = 'tm-li-denuncia-es-news';
  const STYLE_ID = 'tm-li-segnala-style';
  const STEP_TIMEOUT = 9000;
  const MENU_ITEMS = [
    'Denunciar empleo', 'Denunciar este empleo', 'Denunciar oferta de empleo', 'Denunciar esta oferta de empleo',
    'Denunciar oferta', 'Informar sobre este empleo', 'Reportar empleo', 'Reportar este empleo',
    'Report this job', 'Report job', 'Segnala offerta di lavoro', 'Segnala annuncio',
  ];

  let running = false;
  let toastTimer = null;
  let styleEl = null;
  let gmStyleAttempted = false;

  const memStore = {}; // ripiego fuori da Tampermonkey (anteprima/console)
  function storeGet(key, fallback) {
    try {
      if (typeof GM_getValue === 'function') {
        const v = GM_getValue(key, undefined);
        return v === undefined ? fallback : v;
      }
    } catch (e) { /* ripiego sotto */ }
    return key in memStore ? memStore[key] : fallback;
  }
  function storeSet(key, value) {
    memStore[key] = value;
    try {
      if (typeof GM_setValue === 'function') GM_setValue(key, value);
    } catch (e) { /* resta in memoria */ }
  }
  function getCfg() {
    let message = String(storeGet(STORE.message, DEFAULT_MESSAGE) || DEFAULT_MESSAGE);
    if (message.trim() === OLD_DEFAULT_MESSAGE) message = DEFAULT_MESSAGE;
    return { message, email: REPORT_EMAIL };
  }

  // ------------------------------- helper base ------------------------------
  const norm = (s) =>
    String(s || '').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // Pausa de duración variable entre pasos, a ritmo de una persona.
  const pause = (min, max) => sleep(min + Math.random() * (max - min));

  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    if (!el.getClientRects().length) return false;
    const cs = window.getComputedStyle(el);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  async function waitFor(fn, desc, timeout) {
    const limit = timeout || STEP_TIMEOUT;
    const t0 = Date.now();
    let lastErr = null;
    for (;;) {
      try {
        const v = fn();
        if (v) return v;
        lastErr = null;
      } catch (e) {
        lastErr = e;
      }
      if (Date.now() - t0 > limit) {
        const detail = lastErr ? ' (último error: ' + (lastErr.message || lastErr) + ')' : '';
        throw new Error('tiempo agotado: no encontrado — ' + desc + detail);
      }
      await sleep(100);
    }
  }

  function clickEl(el) {
    if (!el) throw new Error('falta el elemento en el que hacer clic');
    try { el.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (e) {}
    try { el.focus({ preventScroll: true }); } catch (e) {}
    el.click();
  }

  // Imposta il valore in modo che lo percepisca anche un componente React.
  function setNativeValue(el, value) {
    let proto = null;
    if (el instanceof HTMLSelectElement) proto = HTMLSelectElement.prototype;
    else if (el instanceof HTMLTextAreaElement) proto = HTMLTextAreaElement.prototype;
    else if (el instanceof HTMLInputElement) proto = HTMLInputElement.prototype;
    const desc = proto ? Object.getOwnPropertyDescriptor(proto, 'value') : null;
    if (desc && desc.set) desc.set.call(el, value);
    else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // Cerca un cliccabile con testo esattamente uguale a uno di `texts`.
  function findByExactText(root, texts, selector) {
    const wanted = texts.map(norm);
    const sel = selector || 'button, a, [role="button"], [role="menuitem"], [role="option"], li, label';
    const els = Array.from(root.querySelectorAll(sel));
    const hit = els.filter((el) => isVisible(el) && wanted.indexOf(norm(el.textContent)) !== -1);
    if (!hit.length) return null;
    const prio = (el) =>
      el.tagName === 'BUTTON' ? 0 :
      el.tagName === 'A' ? 1 :
      el.getAttribute('role') === 'menuitem' ? 2 :
      el.getAttribute('role') === 'option' ? 3 : 4;
    hit.sort((a, b) => prio(a) - prio(b));
    return hit[0];
  }

  // Voce di menu "Denunciar empleo": prima testo esatto, poi un ripiego più
  // largo (testo che inizia con "denunciar"/"reportar"/"report") perché il
  // testo spagnolo esatto di LinkedIn non è stato verificato dal vivo.
  function findMenuItem(root) {
    const exact = findByExactText(root, MENU_ITEMS);
    if (exact) return exact;
    const els = Array.from(root.querySelectorAll('[role="menuitem"], [role="menu"] li, [role="menu"] button, [role="menu"] a, .artdeco-dropdown__content li'));
    return els.find((el) => {
      if (!isVisible(el) || el.id === BTN_ID) return false;
      const t = norm(el.textContent);
      return t.length < 60 && /^(denunciar|reportar|informar sobre|report)\b/.test(t);
    }) || null;
  }

  // Etichetta del pulsante costruita via DOM: con i Trusted Types attivi
  // (CSP di LinkedIn) assegnare una stringa a innerHTML lancia TypeError.
  function setBtnLabel(btn, text, withFlag) {
    const nodes = [];
    if (withFlag) {
      const flag = document.createElement('span');
      flag.setAttribute('aria-hidden', 'true');
      flag.textContent = '⚑';
      nodes.push(flag);
    }
    const label = document.createElement('span');
    label.textContent = text;
    nodes.push(label);
    btn.replaceChildren(...nodes);
  }

  // Círculo que gira. Solo anima "transform": el navegador lo mueve fuera del
  // hilo principal y no se para mientras html2canvas dibuja la captura.
  function spinner() {
    const s = h('span',
      'display:inline-block;box-sizing:border-box;flex-shrink:0;width:14px;height:14px;' +
      'border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;' +
      'will-change:transform;animation:tm-li-denuncia-spin .8s linear infinite;');
    s.setAttribute('aria-hidden', 'true');
    return s;
  }

  // Aspecto del botón según "running". También se usa al crearlo: LinkedIn puede
  // redibujar la fila a mitad de la denuncia y el botón nuevo no debe parecer activo.
  function syncBtnState(btn) {
    btn.disabled = running;
    btn.style.background = btn.style.borderColor = running ? '#5e5e5e' : '#0a66c2';
    setBtnLabel(btn, running ? 'Denunciando…' : 'Denunciar (auto)', !running);
    if (running) btn.prepend(spinner());
  }

  // Espera a que el navegador pinte lo último que ha cambiado. En una pestaña
  // oculta no hay requestAnimationFrame: se sigue a los 300 ms.
  function nextPaint() {
    return new Promise((resolve) => {
      setTimeout(resolve, 300);
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 0)));
    });
  }

  // ------------------------------ stato / messaggi --------------------------
  const TOAST_STYLE =
    'display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:20px;' +
    'z-index:2147483647;max-width:min(92vw,640px);padding:10px 16px;border-radius:10px;' +
    'color:#fff;font-family:inherit;font-size:14px;line-height:1.45;' +
    'box-shadow:0 6px 24px rgba(0,0,0,.4);text-align:center;' +
    'background:rgba(25,25,25,.94);';

  function setStatus(msg, kind) {
    console.log('[DenunciaLinkedInES] ' + msg);
    const st = document.getElementById('tm-li-seg-panel-status');
    if (st) {
      st.textContent = msg;
      st.dataset.kind = kind || 'info';
      st.style.background = kind === 'err' ? '#fdecec' : kind === 'ok' ? '#e6f4e6' : '#eef4fb';
    }
    let toast = document.getElementById(TOAST_ID);
    if (!toast) {
      toast = h('div', TOAST_STYLE);
      toast.id = TOAST_ID;
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    // Denuncia en curso: el aviso lleva el círculo y no se oculta solo.
    const busy = running && !kind;
    toast.textContent = msg;
    if (busy) {
      const sp = spinner();
      sp.style.marginRight = '10px';
      sp.style.verticalAlign = '-2px';
      toast.prepend(sp);
    }
    toast.dataset.kind = kind || 'info';
    toast.style.background =
      kind === 'err' ? '#b00020' : kind === 'ok' ? '#1b5e20' : 'rgba(25,25,25,.94)';
    toast.hidden = false;
    toast.style.display = 'block';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = null;
    if (busy) return;
    toastTimer = setTimeout(() => {
      toast.hidden = true;
      toast.style.display = 'none';
    }, 7000);
  }

  // --------------------------------- CSS ------------------------------------
  // Solo regole che non si possono mettere inline (hover/disabled). Tutto il
  // resto (pannello, FAB, toast, campi) è in stile inline, così il CSS della
  // pagina non può scavalcare nulla.
  function ensureStyle() {
    if (styleEl && styleEl.isConnected) return;
    const css = `
      .tm-li-segnala-btn:hover:not(:disabled){background:#004182 !important;border-color:#004182 !important}
      .tm-li-segnala-btn:disabled{opacity:1 !important;cursor:wait !important}
      @keyframes tm-li-denuncia-spin{to{transform:rotate(360deg)}}
      #${FAB_ID}:hover{background:#eef4fb !important}
      #${PANEL_ID} button:hover{filter:brightness(.96)}
    `;
    // GM_addStyle inietta il CSS bypassando la CSP della pagina; ripiego <style>.
    if (typeof GM_addStyle === 'function') {
      try {
        const el = GM_addStyle(css);
        if (el && el.nodeType === 1 && el.isConnected) {
          styleEl = el;
          return;
        }
        if (!gmStyleAttempted) {
          gmStyleAttempted = true; // il CSS è stato iniettato ma non possiamo tenerne traccia
          return;
        }
      } catch (e) { /* ripiego sotto */ }
    }
    let el = document.getElementById(STYLE_ID);
    if (!el) {
      el = document.createElement('style');
      el.id = STYLE_ID;
      el.textContent = css;
      (document.head || document.documentElement).appendChild(el);
    }
    styleEl = el;
  }

  // --------------------------- pannello di config ---------------------------
  // NB: gli stili qui sono INLINE su ogni elemento, di proposito: il foglio
  // CSS iniettato non è affidabile sui campi di questa pagina.
  function h(tag, cssText, text) {
    const e = document.createElement(tag);
    if (cssText) e.style.cssText = cssText;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  const PANEL_STYLE =
    'display:none;position:fixed;left:16px;bottom:64px;z-index:2147483647;width:370px;' +
    'max-width:calc(100vw - 32px);max-height:calc(100vh - 96px);overflow:auto;' +
    'background:#fff;color:#191919;border:1px solid rgba(0,0,0,.25);border-radius:12px;' +
    'box-shadow:0 8px 32px rgba(0,0,0,.35);padding:14px 16px;' +
    'font-family:inherit;font-size:14px;line-height:1.45;';
  const FAB_STYLE =
    'position:fixed;left:16px;bottom:16px;z-index:2147483647;padding:8px 14px;' +
    'border-radius:999px;border:1px solid #0a66c2;background:#fff;color:#0a66c2;' +
    'font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;pointer-events:auto;' +
    'box-shadow:0 2px 10px rgba(0,0,0,.25);';
  const NOTE_STYLE = 'font-size:12px;color:rgba(0,0,0,.65);margin-top:8px;';
  const LABEL_STYLE = 'display:block;font-weight:600;margin:12px 0 4px;font-size:13px;';
  const FIELD_STYLE =
    'display:block;width:100%;box-sizing:border-box;padding:8px;' +
    'border:1px solid rgba(0,0,0,.55);border-radius:6px;background:#fff;color:#191919;' +
    'font-family:inherit;font-size:14px;line-height:1.45;';
  const BTN_STYLE =
    'padding:7px 14px;border-radius:999px;cursor:pointer;font-family:inherit;' +
    'font-size:13px;font-weight:600;';

  function ensureFab() {
    let fab = document.getElementById(FAB_ID);
    if (fab) return fab;
    fab = h('button', FAB_STYLE, '⚙ Config. denuncia');
    fab.type = 'button';
    fab.id = FAB_ID;
    fab.title = 'Configurar el mensaje y el correo de la denuncia automática';
    fab.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
    fab.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      togglePanel();
    });
    document.body.appendChild(fab);
    return fab;
  }

  function buildPanel() {
    ensureStyle();
    if (document.getElementById(PANEL_ID)) { ensureFab(); return; }

    const panel = h('section', PANEL_STYLE);
    panel.id = PANEL_ID;
    panel.hidden = true;
    panel.style.display = 'none'; // esplicito: hidden da solo viene scavalcato dal CSS pagina
    panel.setAttribute('aria-label', 'Configuración de la denuncia en LinkedIn');

    const intro = h('div', NOTE_STYLE,
      'El script rellena el formulario de denuncia "Contenido ilegal" ' +
      'y se detiene antes de "Enviar denuncia". El envío lo haces tú.');
    intro.style.marginTop = '0';

    const labMsg = h('label', LABEL_STYLE, 'Mensaje para el campo de "otros detalles"');
    labMsg.htmlFor = 'tm-li-seg-msg';
    const ta = h('textarea', FIELD_STYLE + 'height:110px;resize:vertical;');
    ta.id = 'tm-li-seg-msg';
    ta.rows = 6;

    const labEmail = h('label', LABEL_STYLE, 'Correo electrónico para el formulario (fijo)');
    labEmail.htmlFor = 'tm-li-seg-email';
    const inpEmail = h('input', FIELD_STYLE);
    inpEmail.id = 'tm-li-seg-email';
    inpEmail.type = 'email';
    inpEmail.autocomplete = 'off';
    inpEmail.value = REPORT_EMAIL;
    inpEmail.readOnly = true;
    inpEmail.style.background = '#f3f2ef';

    const row = h('div', 'display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;');
    const btnSave = h('button', BTN_STYLE + 'background:#0a66c2;color:#fff;border:1px solid #0a66c2;', 'Guardar');
    const btnDefault = h('button', BTN_STYLE + 'background:#fff;color:#0a66c2;border:1px solid #0a66c2;', 'Mensaje por defecto');
    const btnClose = h('button', BTN_STYLE + 'background:#fff;color:#0a66c2;border:1px solid #0a66c2;', 'Cerrar');
    btnSave.type = 'button';
    btnDefault.type = 'button';
    btnClose.type = 'button';
    row.append(btnSave, btnDefault, btnClose);

    const note = h('div', NOTE_STYLE,
      'El mensaje se guarda en Tampermonkey (GM storage) solo en este ' +
      'navegador. El correo es siempre ' + REPORT_EMAIL + ' y no se puede cambiar: ' +
      'las confirmaciones de LinkedIn que llegan ahí se publican en la lista de ofertas denunciadas.');
    const status = h('div',
      'margin-top:12px;padding:8px 10px;border-radius:8px;background:#eef4fb;' +
      'font-size:13px;white-space:pre-wrap;', 'Listo.');
    status.id = 'tm-li-seg-panel-status';
    status.dataset.kind = 'info';
    status.setAttribute('aria-live', 'polite');

    panel.append(
      h('h2', 'font-size:15px;margin:0 0 4px;', 'Denuncia en LinkedIn — configuración'),
      intro, labMsg, ta, labEmail, inpEmail, row, note, status
    );
    document.body.appendChild(panel);
    ensureFab();

    btnSave.addEventListener('click', () => {
      storeSet(STORE.message, ta.value.trim() || DEFAULT_MESSAGE);
      setStatus('Configuración guardada en Tampermonkey (solo en este navegador).', 'ok');
    });
    btnDefault.addEventListener('click', () => {
      ta.value = DEFAULT_MESSAGE;
      setStatus('Mensaje por defecto insertado: pulsa "Guardar" para usarlo.');
    });
    btnClose.addEventListener('click', () => togglePanel(false));
  }

  function togglePanel(force) {
    buildPanel();
    let panel = document.getElementById(PANEL_ID);
    if (!panel || !panel.querySelector('#tm-li-seg-msg')) {
      if (panel) panel.remove();
      const fab = document.getElementById(FAB_ID);
      if (fab) fab.remove();
      buildPanel();
      panel = document.getElementById(PANEL_ID);
    }
    const isShown = panel.style.display !== 'none';
    const show = typeof force === 'boolean' ? force : !isShown;
    if (show) {
      const cfg = getCfg();
      panel.querySelector('#tm-li-seg-msg').value = cfg.message;
      panel.querySelector('#tm-li-seg-email').value = REPORT_EMAIL;
    }
    panel.style.display = show ? 'block' : 'none';
    panel.hidden = !show;
    const news = document.getElementById(NEWS_ID);
    if (show && news) news.remove(); // vuelve al cerrar el panel (syncNews)
  }

  // ------------------------- pulsante accanto ai ⋯ -------------------------
  // Tutte le pagine /jobs/*: dettaglio (/jobs/view/<id>) e vista elenco
  // (/jobs/search-results/ o /jobs/search/) condividono lo stesso pannello.
  const isJobsPage = () => /^\/jobs\//.test(window.location.pathname);
  const isJobViewPath = () => /^\/jobs\/view\//.test(window.location.pathname);

  // Pulsante di candidatura dell'annuncio: "Candidati" (sito esterno) oppure
  // "Candidatura semplice" / "Easy Apply".
  function findApplyEl() {
    const els = Array.from(document.querySelectorAll('a, button'));
    return els.find((el) => {
      if (!isVisible(el)) return false;
      const text = norm(el.textContent);
      const label = norm(el.getAttribute('aria-label') || '');
      return (
        text === 'candidati' ||
        text === 'solicitar' ||
        text === 'solicitud sencilla' ||
        label.indexOf('solicitar en') === 0 ||
        label.indexOf('solicitud sencilla') === 0 ||
        text === 'apply' ||
        text === 'candidatura semplice' ||
        text === 'easy apply' ||
        label.indexOf('candidati sul sito') === 0 ||
        label.indexOf('apply on company') === 0 ||
        label.indexOf('candidatura semplice per') === 0 ||
        label.indexOf('easy apply to this job') === 0 ||
        label === 'easy apply'
      );
    }) || null;
  }

  // Titolo annuncio: nella pagina reale è un <p> (niente <h1>); il suo testo
  // è il primo segmento di document.title ("Titolo | Azienda | LinkedIn").
  function findJobTitleEl() {
    const wanted = norm((document.title || '').split('|')[0]);
    if (wanted) {
      const hits = Array.from(
        document.querySelectorAll('h1, h2, h3, h4, h5, h6, p, span, div, [role="heading"]')
      ).filter((el) =>
        isVisible(el) && norm(el.textContent) === wanted && el.childElementCount <= 3
      );
      if (hits.length) return hits[0];
    }
    return document.querySelector('h1');
  }

  function findMoreButton() {
    // Dagli HTML salvati: il ⋯ dell'annuncio ha aria-label "Altre opzioni".
    // Anche le card dei lavori simili hanno "Altre opzioni", ma stanno dentro
    // un <a> e in un altro contenitore: si sceglie il ⋯ che condivide il
    // contenitore locale con "Candidati" / col titolo annuncio.
    const cands = Array.from(document.querySelectorAll('button, [role="button"]')).filter((el) => {
      if (!isVisible(el) || el.id === BTN_ID) return false;
      const label = norm(el.getAttribute('aria-label') || el.getAttribute('title') || '');
      const text = norm(el.textContent);
      return (
        /altre opzioni|altre azioni|più opzioni|più azioni|more options|more actions|mostra opzioni|show more options|más opciones|más acciones|otras opciones|ver más opciones/.test(label) ||
        ['⋯', '...', '…', '•••'].indexOf(text) !== -1
      );
    });
    if (!cands.length) return null;

    // "Salva" è sempre nel pannello dell'annuncio (anche con Easy Apply):
    // è l'àncora più affidabile per arrivare al ⋯ di quel pannello.
    const anchors = [findSaveButton(document), findApplyEl(), findJobTitleEl(), document.querySelector('h1')].filter(Boolean);
    for (const anchor of anchors) {
      let anc = anchor;
      for (let i = 0; i < 8 && anc; i++) {
        const hits = cands.filter((c) => anc.contains(c));
        const good = hits.find((c) => !c.closest('a')) || hits[0];
        if (good) return good;
        anc = anc.parentElement;
      }
    }
    return cands.find((c) => !c.closest('a')) || cands[0];
  }

  // Pulsante "Salva" dell'annuncio (aria-label "Salva l'offerta di lavoro").
  function findSaveButton(scope) {
    const els = Array.from(scope.querySelectorAll('button, a'));
    return els.find((el) => {
      if (!isVisible(el)) return false;
      // Escludi i pulsanti della nostra UI (il pannello ha un "Salva").
      if (el.closest('#' + PANEL_ID) || el.id === FAB_ID) return false;
      const text = norm(el.textContent);
      const label = norm(el.getAttribute('aria-label') || '');
      return (
        text === 'salva' ||
        text === 'guardar' ||
        label.indexOf('guardar') === 0 ||
        text === 'save' ||
        label.indexOf("salva l'offerta") === 0 ||
        label.indexOf('save this job') === 0 ||
        label.indexOf('save job') === 0
      );
    }) || null;
  }

  // Trova lo "slot" del pulsante e la riga che lo contiene: normalmente il
  // pulsante sta in un <div> wrapper, figlio di una riga flex che contiene
  // anche gli altri pulsanti (Candidati/Candidatura semplice + Salva).
  function slotOf(el) {
    const parent = el.parentElement;
    if (!parent) return null;
    const slot = parent.children.length === 1 ? parent : el;
    const row = slot === el ? parent : parent.parentElement;
    return row ? { row, slot } : null;
  }

  // Riga dei pulsanti dell'annuncio. Si parte da "Salva" (presente anche
  // negli annunci con "Candidatura semplice"/Easy Apply, dove "Candidati"
  // non esiste); se manca, si ripiega sul pulsante di candidatura.
  function findActionRow() {
    const save = findSaveButton(document);
    if (save) {
      const s = slotOf(save);
      if (s) return s;
    }
    const apply = findApplyEl();
    if (apply) {
      const a = slotOf(apply);
      if (a) return a;
    }
    return null;
  }

  function injectButton() {
    if (!isJobsPage()) {
      const old = document.getElementById(BTN_ID);
      if (old) old.remove();
      return false;
    }
    const existing = document.getElementById(BTN_ID);
    if (existing && existing.isConnected) {
      const current = findActionRow();
      // DOM del nuovo annuncio non ancora pronto: lascio stare quello che c'è.
      if (!current) return true;
      const wrapper = existing.parentElement;
      const inRightPlace =
        wrapper && wrapper.id === WRAP_ID &&
        wrapper.parentElement === current.row &&
        wrapper.previousElementSibling === current.slot;
      if (inRightPlace) return true;
      // Il pulsante è rimasto in una riga vecchia: lo tolgo e lo ricreo.
      if (wrapper && wrapper.id === WRAP_ID) wrapper.remove();
      else existing.remove();
    }

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = BTN_ID;
    btn.className = 'tm-li-segnala-btn';
    btn.style.cssText =
      'display:inline-flex;align-items:center;gap:6px;flex-shrink:0;' +
      'padding:6px 14px;border-radius:999px;border:1px solid #0a66c2;background:#0a66c2;' +
      'color:#fff;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;' +
      'vertical-align:middle;white-space:nowrap;';
    syncBtnState(btn);
    btn.title =
      'Abre la denuncia "Contenido ilegal", la rellena y se detiene antes de enviar';
    btn.setAttribute('aria-label', 'Denunciar oferta de empleo (automático, se detiene antes de enviar)');
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      runReport();
    });

    // Posizione preferita: nella stessa riga di "Candidati" e "Salva",
    // dentro un <div> con la stessa classe del wrapper di "Salva" così
    // spaziature e allineamento restano quelli di LinkedIn.
    const action = findActionRow();
    if (action) {
      const wrap = document.createElement('div');
      wrap.id = WRAP_ID;
      wrap.className = action.slot.className;
      wrap.style.cssText = action.slot.style.cssText || '';
      wrap.appendChild(btn);
      action.slot.insertAdjacentElement('afterend', wrap);
      return true;
    }

    // Ripiego (solo la pagina di dettaglio): se la riga Candidati/Salva
    // non c'è, resta accanto al ⋯. Nella vista elenco niente pulsanti
    // accanto ai ⋯ delle card della lista.
    if (!isJobViewPath()) return false;
    const more = findMoreButton();
    if (!more) return false;
    btn.style.marginLeft = '8px';
    more.insertAdjacentElement('afterend', btn);
    return true;
  }

  // ------------------------- correo fijo y bloqueado ------------------------
  // El campo de correo del formulario queda en solo lectura con REPORT_EMAIL:
  // si algo lo cambia, se restaura, y se vuelve a comprobar justo antes de "Enviar".
  let lockedEmailInput = null;
  function lockEmailField(input) {
    lockedEmailInput = input;
    if (input.dataset.tmEmailLocked === '1') return;
    input.dataset.tmEmailLocked = '1';
    input.readOnly = true;
    input.setAttribute('aria-readonly', 'true');
    input.title = 'Correo fijo: las confirmaciones de LinkedIn se publican en la lista de ofertas denunciadas.';
    input.style.background = '#f3f2ef';
    const restore = () => {
      if (input.value !== REPORT_EMAIL) setNativeValue(input, REPORT_EMAIL);
    };
    ['input', 'change', 'blur', 'paste', 'drop'].forEach((ev) =>
      input.addEventListener(ev, () => setTimeout(restore, 0), true)
    );
  }
  document.addEventListener('click', (ev) => {
    const input = lockedEmailInput;
    if (!input || !input.isConnected) return;
    const b = ev.target && ev.target.closest && ev.target.closest('button');
    if (!b) return;
    const dlg = findReportDialog();
    if (!dlg || !dlg.contains(b) || !dlg.contains(input)) return;
    if (input.value !== REPORT_EMAIL) setNativeValue(input, REPORT_EMAIL);
  }, true);

  // ------------------------------- dialog -----------------------------------
  function findReportDialog() {
    const heads = Array.from(document.querySelectorAll('h1, h2, [role="heading"]')).filter(
      (el) =>
        isVisible(el) &&
        ['denunciar', 'reportar', 'informar sobre', 'segnala questa offerta di lavoro', 'segnala offerta di lavoro', 'report this job']
          .some((t) => norm(el.textContent).indexOf(t) !== -1)
    );
    for (const h of heads) {
      const dlg = h.closest('dialog') || h.closest('[role="dialog"]') || h.closest('[aria-modal="true"]');
      if (dlg) return dlg;
      let anc = h.parentElement;
      for (let i = 0; i < 7 && anc; i++) {
        if (findByExactText(anc, ['Siguiente', 'Continuar', 'Atrás', 'Volver', 'Avanti', 'Continue', 'Indietro', 'Back'])) return anc;
        anc = anc.parentElement;
      }
    }
    const anyDlg = Array.from(document.querySelectorAll('dialog[open], [role="dialog"], [aria-modal="true"]'))
      .filter(isVisible);
    return anyDlg[0] || null;
  }

  function closeReportDialog() {
    const dlg = findReportDialog();
    if (!dlg) return false;
    const btn =
      dlg.querySelector('button[data-dialog-dismiss]') ||
      Array.from(dlg.querySelectorAll('button')).find((b) =>
        /^(cerrar|descartar|chiudi|close|dismiss)$/.test(norm(b.getAttribute('aria-label') || ''))
      );
    if (btn && isVisible(btn)) {
      clickEl(btn);
      return true;
    }
    if (dlg.tagName === 'DIALOG' && typeof dlg.close === 'function') {
      try { dlg.close(); return true; } catch (e) { /* sotto */ }
    }
    throw new Error(
      'no puedo cerrar el diálogo que ya está abierto: ciérralo a mano (X o Esc) y vuelve a intentarlo'
    );
  }

  // Elemento (label/p/span/…) che inizia con uno degli hint di testo.
  function findLabelElement(root, hints) {
    const wanted = hints.map(norm);
    const els = Array.from(root.querySelectorAll('label, p, span, div')).filter(isVisible);
    const cands = els
      .map((el) => ({ el, t: norm(el.textContent) }))
      .filter((c) => wanted.some((w) => c.t === w || c.t.indexOf(w) === 0))
      .sort((a, b) => a.t.length - b.t.length);
    return cands.length ? cands[0].el : null;
  }

  // Controllo associato all'etichetta: for/id, discendente, o campo vicino.
  function findControlByLabel(root, hints, selector) {
    const lab = findLabelElement(root, hints);
    if (!lab) return null;
    if (lab.tagName === 'LABEL' && lab.htmlFor) {
      const byId = document.getElementById(lab.htmlFor);
      if (byId && root.contains(byId)) return byId;
    }
    const inner = lab.querySelector(selector);
    if (inner) return inner;
    let anc = lab.parentElement;
    for (let i = 0; i < 5 && anc; i++) {
      const hits = anc.querySelectorAll(selector);
      if (hits.length === 1) return hits[0];
      if (hits.length > 1) break; // contenitore con più campi: ambiguo, meglio il ripiego
      anc = anc.parentElement;
    }
    return null;
  }

  // Sceglie un'opzione da una tendina (select nativa o combobox su misura).
  async function pickDropdown(dialog, hints, orderIndex, optionTexts, nome, ariaSelector) {
    let control =
      (ariaSelector && dialog.querySelector(ariaSelector)) ||
      findControlByLabel(dialog, hints, 'select') ||
      findControlByLabel(dialog, hints, '[role="combobox"]');
    if (!control) control = dialog.querySelectorAll('select')[orderIndex] || null;
    if (!control) throw new Error('desplegable no encontrado: ' + nome);

    if (control.tagName === 'SELECT') {
      const wanted = optionTexts.map(norm);
      const opt = Array.from(control.options).find(
        (o) => wanted.indexOf(norm(o.textContent)) !== -1 || wanted.indexOf(norm(o.value)) !== -1
      );
      if (!opt) {
        const disponibili = Array.from(control.options).map((o) => norm(o.textContent)).join(', ');
        throw new Error(
          'la opción "' + optionTexts[0] + '" no está en el desplegable ' + nome +
          ' (disponibles: ' + disponibili + ')'
        );
      }
      setNativeValue(control, opt.value);
      await sleep(250);
      if (control.value !== opt.value) {
        throw new Error(
          'el desplegable "' + nome + '" no ha mantenido el valor "' + optionTexts[0] +
          '" (valor actual: ' + JSON.stringify(control.value) + ')'
        );
      }
      return;
    }

    // Combobox personalizzato: clicco e cerco l'opzione (spesso è un portale in fondo al body).
    clickEl(control);
    await sleep(300);
    const opt = await waitFor(
      () => findByExactText(document, optionTexts, '[role="option"], button, a, li, [role="menuitem"]'),
      'opción "' + optionTexts[0] + '" del desplegable ' + nome,
      5000
    );
    clickEl(opt);
    await sleep(250);
  }

  async function fillField(el, value, desc) {
    try { el.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (e) {}
    try { el.focus({ preventScroll: true }); } catch (e) {}
    setNativeValue(el, value);
    await sleep(250);
    if (el.value !== value) {
      throw new Error(
        'el campo "' + desc + '" no ha mantenido el valor ' +
        '(valor actual: ' + JSON.stringify(el.value) + ')'
      );
    }
  }

  // Testo "umano" associato a una casella: aria-label, label for/id, label
  // contenente, o contenitore immediato (solo se corto).
  function associatedText(root, control) {
    const parts = [];
    const aria = norm(control.getAttribute('aria-label') || '');
    if (aria) parts.push(aria);
    if (control.id) {
      const lab = Array.from(root.querySelectorAll('label')).find((l) => l.htmlFor === control.id);
      if (lab) parts.push(norm(lab.textContent));
    }
    const closeLab = control.closest('label');
    if (closeLab) parts.push(norm(closeLab.textContent));
    let anc = control.parentElement;
    for (let i = 0; i < 2 && anc; i++) {
      const t = norm(anc.textContent);
      if (t && t.length < 300) parts.push(t);
      anc = anc.parentElement;
    }
    return parts.join(' | ');
  }

  // Spunta SOLO la conferma finale; la casella DSA ("segnalatore attendibile")
  // non contiene il testo cercato e resta dov'è.
  async function checkConfirmation(dialog) {
    let target = dialog.querySelector(
      'input[type="checkbox"][aria-label*="accurata e completa" i], ' +
      'input[type="checkbox"][aria-label*="accurate and complete" i], ' +
      'input[type="checkbox"][aria-label*="exacta y completa" i], ' +
      'input[type="checkbox"][aria-label*="precisa y completa" i], ' +
      'input[type="checkbox"][aria-label*="veraz y completa" i], ' +
      'input[type="checkbox"][aria-label*="correcta y completa" i]'
    );
    if (!target) {
      const boxes = Array.from(dialog.querySelectorAll('input[type="checkbox"], [role="checkbox"]'));
      target = boxes.find((b) => {
        const t = associatedText(dialog, b);
        return /accurata e completa|accurate and complete|(exacta|precisa|veraz|correcta) y completa/.test(t) &&
          !/segnalatore attendibile|trusted flagger|alertador fiable|comunicante fiable|informante de confianza/.test(t);
      });
    }
    if (!target) {
      throw new Error(
        'casilla de confirmación final ("…exacta y completa") no encontrada: ' +
        'quizá haya que desplazar el contenido del diálogo'
      );
    }
    const isChecked = (el) =>
      el.tagName === 'INPUT' ? el.checked : el.getAttribute('aria-checked') === 'true';
    if (isChecked(target)) return;
    try { target.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (e) {}
    await sleep(150);
    let clickable = target;
    if (target.id) {
      const lab = Array.from(dialog.querySelectorAll('label')).find((l) => l.htmlFor === target.id);
      if (lab) clickable = lab;
    } else if (target.closest('label')) {
      clickable = target.closest('label');
    }
    clickEl(clickable);
    try {
      await waitFor(() => isChecked(target), 'casilla de confirmación marcada', 1500);
      return;
    } catch (e) { /* secondo tentativo: click diretto sull'input */ }
    clickEl(target);
    await waitFor(() => isChecked(target), 'casilla de confirmación marcada (segundo intento)', 1500);
  }

  // ------------------------------ archivo -----------------------------------
  // Al rellenar la denuncia se guarda una copia de la oferta tal como se ve
  // ahora (puesto, empresa, ubicación, salario si LinkedIn lo muestra y
  // descripción completa) y se envía a la aplicación de Apps Script del
  // proyecto. Allí queda pendiente y solo se publica en la web cuando LinkedIn
  // confirma por correo la denuncia de esta oferta. No se envía nada sobre
  // quien denuncia: ni nombre, ni cuenta, ni el texto del formulario. Si el
  // envío falla, se reintenta en la siguiente página de LinkedIn (cola en
  // Tampermonkey, como mucho ARCHIVE_QUEUE_MAX copias).
  const ARCHIVE_URL = 'https://script.google.com/macros/s/AKfycbySPVXnUbuThl_ghIEY6CQbVDT7Xq1ecggulU5ZUit9G8GIC-KG4zQgVAFpc_AYzdxdWA/exec';
  const ARCHIVE_QUEUE = 'liDenunciaES.archiveQueue';
  const ARCHIVE_QUEUE_MAX = 10;
  const ARCHIVE_MAX_TRIES = 6;
  const ABOUT_HEADINGS = ['acerca del empleo', 'acerca de este empleo', 'about the job', "informazioni sull'offerta di lavoro", 'descrizione del lavoro'];
  const SCRIPT_VERSION = (typeof GM_info === 'object' && GM_info && GM_info.script && GM_info.script.version) || '';

  function currentJobId() {
    const m = window.location.pathname.match(/\/jobs\/view\/(?:[^/]*?-)?(\d{6,20})/);
    if (m) return m[1];
    const q = new URLSearchParams(window.location.search).get('currentJobId');
    return q && /^\d{6,20}$/.test(q) ? q : '';
  }

  const textOf = (el) => String((el && (el.innerText || el.textContent)) || '')
    .replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

  // Bloque "Acerca del empleo": por clases conocidas y, si cambian, por el título.
  function findDescriptionEl() {
    const known = document.querySelector(
      '#job-details, .jobs-description__content, .jobs-description-content__text, .jobs-box__html-content, [data-testid="expandable-text-box"]'
    );
    if (known && textOf(known).length > 80) return known;
    const heads = Array.from(document.querySelectorAll('h1, h2, h3, h4, p, span, div'))
      .filter((el) => el.childElementCount <= 2 && ABOUT_HEADINGS.indexOf(norm(el.textContent)) !== -1);
    for (const hd of heads) {
      let box = hd.parentElement;
      for (let i = 0; box && i < 5; i++, box = box.parentElement) {
        const len = textOf(box).length;
        if (len > norm(hd.textContent).length + 80) return len < 60000 ? box : null;
      }
    }
    return null;
  }

  // Abre "… más" / "Ver más" dentro de la descripción para copiarla entera.
  async function expandDescription(box) {
    const more = Array.from(box.querySelectorAll('button, [role="button"]')).find((b) =>
      /^(…|\.\.\.)?\s*(ver |mostrar )?(más|more|altro|see more|show more|mostra di più)$/.test(norm(b.textContent)) ||
      /^(ver|mostrar) más|^(see|show) more|^mostra (di più|altro)/.test(norm(b.getAttribute('aria-label') || ''))
    );
    if (more && isVisible(more)) { clickEl(more); await sleep(500); }
  }

  // Ubicación: en la cabecera de la oferta, la línea "Lugar · hace 2 días · …".
  function findLocation(company) {
    const title = findJobTitleEl();
    let top = title;
    for (let i = 0; top && i < 8 && !findSaveButton(top); i++) top = top.parentElement;
    if (!top) return '';
    const desc = findDescriptionEl();
    const line = Array.from(top.querySelectorAll('div, span, p'))
      .filter((el) => !(desc && desc.contains(el))).map((el) => textOf(el))
      .find((t) => t.indexOf(' · ') !== -1 && t.length < 300 && t.indexOf('\n') === -1);
    if (!line) return '';
    const parts = line.split(' · ').map((s) => s.trim()).filter(Boolean);
    const first = parts[0] && norm(parts[0]) === norm(company) ? parts[1] : parts[0];
    return first && !/\d+\s*(h|d|min|sem|hora|día|dia|week|day|hour)/i.test(first) ? first : '';
  }

  // Salario que LinkedIn muestra en la cabecera (casi siempre vacío en estas ofertas).
  // Solo cuenta lo que está en el panel de esta oferta y antes de la descripción: el resto
  // de la página puede llevar tarjetas de otras ofertas con su propio salario.
  function findSalary() {
    const pane = findJobPane();
    const desc = findDescriptionEl();
    if (!pane || !desc || pane === desc) return '';
    const hits = Array.from(pane.querySelectorAll('span, li, a, button, div'))
      .filter((el) => !el.contains(desc) && (el.compareDocumentPosition(desc) & Node.DOCUMENT_POSITION_FOLLOWING))
      .map((el) => textOf(el))
      .filter((t) => t.length < 120 && /(€|eur\b|\$|£)\s?\d|\d\s?(k|mil)?\s?(€|eur\b)/i.test(t) && /\d/.test(t));
    return hits.sort((a, b) => a.length - b.length)[0] || ''; // el elemento más concreto
  }

  async function captureJob() {
    const id = currentJobId();
    if (!id) return null;
    const box = findDescriptionEl();
    if (!box) return null;
    try { await expandDescription(box); } catch (e) { /* se copia lo visible */ }
    const description = textOf(findDescriptionEl() || box)
      .replace(/\n?\s*(…|\.\.\.)?\s*(ver |mostrar )?(más|more|see more|show more)\s*$/i, '').slice(0, 30000);
    if (description.length < 40) return null;
    const parts = String(document.title || '').split('|').map((s) => s.trim());
    const titleEl = findJobTitleEl();
    // En la página de la oferta manda document.title («Puesto | Empresa | LinkedIn»): el primer
    // enlace de la cabecera puede ser una etiqueta como «On-site».
    const pageTitle = isJobViewPath() && parts.length >= 3 ? parts[0].replace(/^\(\d+\+?\)\s*/, '') : '';
    const title = pageTitle || headerTitle(findJobPane(), id) || (isJobViewPath() && titleEl && textOf(titleEl)) || (isJobViewPath() ? parts[0] : '') || '';
    const company = isJobViewPath() && parts.length >= 3 ? parts[1] : '';
    return {
      id,
      title: title.slice(0, 300),
      company: company.slice(0, 300),
      location: findLocation(company).slice(0, 300),
      salary: findSalary().slice(0, 200),
      lang: (document.documentElement.lang || '').slice(0, 10),
      description,
    };
  }

  function gmPost(url, body) {
    return new Promise((resolve, reject) => {
      const xhr = typeof GM_xmlhttpRequest === 'function' ? GM_xmlhttpRequest
        : (typeof GM === 'object' && GM && typeof GM.xmlHttpRequest === 'function' ? GM.xmlHttpRequest : null);
      if (!xhr) { reject(new Error('GM_xmlhttpRequest no disponible')); return; }
      xhr({
        method: 'POST',
        url,
        data: body,
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        timeout: 20000,
        onload: (r) => (r.status >= 200 && r.status < 400 && /"ok"\s*:\s*true/.test(r.responseText || '')
          ? resolve() : reject(new Error('respuesta ' + r.status))),
        onerror: () => reject(new Error('error de red')),
        ontimeout: () => reject(new Error('tiempo agotado')),
      });
    });
  }

  function archiveQueue() {
    const q = storeGet(ARCHIVE_QUEUE, []);
    return Array.isArray(q) ? q : [];
  }

  async function sendArchive(job) {
    const body = JSON.stringify({ ev: 'archive', v: SCRIPT_VERSION, job });
    try {
      await gmPost(ARCHIVE_URL, body);
      return true;
    } catch (e) {
      console.warn('[DenunciaLinkedInES] archivo: ' + e.message + ' (se reintentará)');
      const q = archiveQueue().filter((x) => x && x.job && x.job.id !== job.id);
      // Una captura grande no se guarda en la cola de Tampermonkey (se envía solo el texto).
      const queued = job.shot && job.shot.image && job.shot.image.length > SHOT_QUEUE_B64
        ? Object.assign({}, job, { shot: { meta: job.shot.meta, err: 'demasiado grande para la cola' } }) : job;
      q.push({ job: queued, tries: 1 });
      storeSet(ARCHIVE_QUEUE, q.slice(-ARCHIVE_QUEUE_MAX));
      return false;
    }
  }

  let flushing = false;
  async function flushArchiveQueue() {
    if (flushing) return;
    const q = archiveQueue();
    if (!q.length) return;
    flushing = true;
    try {
      const left = [];
      for (const item of q) {
        if (!item || !item.job) continue;
        try {
          await gmPost(ARCHIVE_URL, JSON.stringify({ ev: 'archive', v: SCRIPT_VERSION, job: item.job }));
        } catch (e) {
          if ((item.tries || 0) + 1 < ARCHIVE_MAX_TRIES) left.push({ job: item.job, tries: (item.tries || 0) + 1 });
        }
      }
      storeSet(ARCHIVE_QUEUE, left);
    } finally {
      flushing = false;
    }
  }

  // ------------------------- captura de pantalla ----------------------------
  // Imagen del panel de la oferta (cabecera + descripción completa) hecha con
  // html2canvas (copia en vendor/, adaptada a los Trusted Types de LinkedIn),
  // con una franja al pie con los datos de la captura: enlace, fecha y hora
  // UTC, versión del script y SHA-256 del texto de la oferta (navegador,
  // ventana y zona horaria van aparte y solo al Drive privado). Antes de dibujarla se quitan, solo en la copia que se
  // fotografía, las fotos, la barra de LinkedIn, los avisos personalizados
  // (contactos, Premium, "tu perfil"…) y el nombre de quien denuncia. Cuando
  // LinkedIn confirma la denuncia, la imagen original se publica en el archivo
  // de la oferta junto a su SHA-256, para que cualquiera pueda comprobarla.
  const SHOT_MAX_PIXELS = 12e6;          // límite de canvas seguro también en iPhone
  const SHOT_MAX_B64 = 6 * 1024 * 1024;  // ~4,5 MB de JPEG
  const SHOT_QUEUE_B64 = 2.5 * 1024 * 1024;
  const RE_PERSONAL = /(\d+\s+(contactos?|conexiones|connections?)|contactos? (que )?trabaja|connections? work|antiguos alumnos|alumni|premium|tu perfil|your profile|coinciden con tu|match your|buen candidato|top applicant|good fit|comp[aá]rate|see how you compare)/i;
  // Publicidad de Premium dentro de la oferta (bloques algo más largos).
  const RE_UPSELL = /(cancel anytime|no hidden fees|cancela cuando quieras|sin (cargos|costes|gastos) ocultos|company insights|informaci[oó]n (exclusiva )?(sobre|de) la empresa|try premium|prueba premium|reactivate premium|reactiva premium|premium gratis|free trial|prueba gratuita)/i;
  const DESC_MARK = 'data-salarios-desc';

  async function sha256Hex(data) {
    const buf = typeof data === 'string' ? new TextEncoder().encode(data) : data;
    const d = await crypto.subtle.digest('SHA-256', buf);
    return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Nombre de quien denuncia, tal como sale en la barra de LinkedIn (foto de "Yo").
  function reporterNames() {
    const out = new Set();
    document.querySelectorAll('header img[alt], nav img[alt], img.global-nav__me-photo, [class*="global-nav__me"] img').forEach((img) => {
      const a = String(img.getAttribute('alt') || '').trim();
      if (a.length >= 3 && a.length <= 80 && !/linkedin|logo/i.test(a)) out.add(a);
    });
    return Array.from(out);
  }

  // Panel de la oferta: se sube desde la descripción hasta el primer bloque que
  // contiene también la cabecera (enlace a /jobs/view/<id>, título, o los
  // botones Solicitar/Guardar). En la vista de resultados (y en el móvil)
  // document.title no es el de la oferta, por eso no basta con el título.
  // Se para antes de llegar a la lista de ofertas o a la barra de LinkedIn.
  function jobLinks(el, id) {
    return Array.from(el.querySelectorAll('a[href*="/jobs/view/"]'))
      .filter((a) => !id || (a.getAttribute('href') || '').indexOf(id) !== -1);
  }
  function findJobPane() {
    const desc = findDescriptionEl();
    if (!desc) return null;
    const id = currentJobId();
    const title = findJobTitleEl();
    // Enlaces a otras ofertas por debajo de la descripción («Ofertas similares»,
    // «Otros también vieron»…) no frenan la subida: en la copia se borra todo lo
    // que va detrás de la descripción. Sí la frenan los de antes (la lista de
    // resultados), porque esa quedaría dentro de la imagen.
    const otherIdBefore = (el) => jobLinks(el).some((a) => {
      const m = (a.getAttribute('href') || '').match(/\/jobs\/view\/(?:[^/?]*?-)?(\d{6,20})/);
      return m && m[1] !== id && Boolean(desc.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_PRECEDING);
    });
    const tooBig = (el) => el === document.body || el === document.documentElement ||
      el.querySelector('#global-nav, header.global-nav, header nav') ||
      (id ? otherIdBefore(el) :
        new Set(jobLinks(el).map((a) => ((a.getAttribute('href') || '').match(/\/jobs\/view\/(?:[^/?]*?-)?(\d{6,20})/) || [])[1]).filter(Boolean)).size > 1);
    const hasHeader = (el) => (id && jobLinks(el, id).some((a) => !desc.contains(a))) ||
      (title && title !== desc && !desc.contains(title) && el.contains(title)) ||
      Boolean(findSaveButton(el) || (findApplyEl() && el.contains(findApplyEl())));
    let pane = desc;
    for (let el = desc.parentElement, i = 0; el && i < 15; el = el.parentElement, i++) {
      if (tooBig(el)) break;
      pane = el;
      if (hasHeader(el)) break;
    }
    return pane;
  }

  // Título de la oferta en la cabecera del panel (enlace a la oferta), para la vista de resultados.
  function headerTitle(pane, id) {
    const a = pane && id ? jobLinks(pane, id).find((x) => textOf(x).length > 2 && textOf(x).length < 200) : null;
    return a ? textOf(a).split('\n')[0] : '';
  }

  // Personas: ni nombres ni fotos de reclutadores, de quien publicó la oferta o de
  // contactos de quien denuncia. Se quitan, fuera de la descripción:
  //  - los bloques «Personas con las que puedes contactar» / «Conoce al equipo
  //    de contratación» / «… y otros en tu red», desde su título;
  //  - cualquier bloque con un enlace a un perfil (/in/…) o con el grado de
  //    contacto («· 2nd», «· 3.er»…).
  const RE_PEOPLE_HEAD = /^(people you can reach out to|meet the hiring team|hiring team|job poster|personas? (a las que|con las que|con quien(es)?) puedes (contactar|dirigirte)|conoce al equipo( de contrataci[oó]n)?|equipo de contrataci[oó]n|anunciante( del empleo)?|persona que (ha )?publica(do)? (el|este) empleo|conosci il team|persone che puoi contattare)$/i;
  const RE_NETWORK = /(and others? in your network|y otr[ao]s? (personas? )?(en|de) tu red|e altr[ie] nella tua rete|[•·]\s*(1st|2nd|3rd\+?|[123]\.?º|[123]\.?er|[123]°)(?!\w)|school alum|antiguo alumno|antigua alumna|company alum)/i;
  function removePeople(root, descClone) {
    // Un bloque que contiene el enlace a la oferta o sus botones es la cabecera: no se sube más.
    const RE_ACTION = /^(solicitar|solicitud sencilla|apply|easy apply|guardar|save|candidati|candidatura semplice|salva)\b/i;
    const job = (el) => el.querySelector('a[href*="/jobs/view/"]') ||
      Array.from(el.querySelectorAll('button, a')).some((b) => RE_ACTION.test((b.textContent || '').trim()));
    const climb = (n, maxLen) => {
      let top = n;
      for (let p = n.parentElement; p && p !== root; p = p.parentElement) {
        if (descClone && p.contains(descClone)) break;
        if (job(p) || (p.textContent || '').length > maxLen) break;
        top = p;
      }
      return top;
    };
    const outside = (n) => !(descClone && (descClone === n || descClone.contains(n) || n.contains(descClone)));
    Array.from(root.querySelectorAll('h1, h2, h3, h4, p, span, div, strong')).forEach((n) => {
      if (!n.isConnected || !outside(n) || n.childElementCount > 3) return;
      const t = (n.textContent || '').replace(/\s+/g, ' ').trim();
      if (t.length < 80 && RE_PEOPLE_HEAD.test(t)) climb(n, 1500).remove();
    });
    Array.from(root.querySelectorAll('a[href*="/in/"], a[href*="/talent/profile/"]')).forEach((a) => {
      if (a.isConnected && outside(a)) climb(a, 500).remove();
    });
    Array.from(root.querySelectorAll('span, div, p, li')).forEach((n) => {
      if (!n.isConnected || !outside(n) || n.childElementCount > 4) return;
      if (n.closest('a[href*="/jobs/view/"]') || job(n)) return; // nunca el título de la oferta
      const t = n.textContent || '';
      if (t.length < 160 && RE_NETWORK.test(t)) climb(n, 500).remove();
    });
  }

  function maskClone(doc, root, names) {
    // En la copia: sin cajas con scroll ni alturas fijas, para que salga todo el texto.
    [root].concat(Array.from(root.querySelectorAll('*'))).forEach((n) => {
      const cs = doc.defaultView.getComputedStyle(n);
      if (/(auto|scroll|hidden|clip)/.test(cs.overflowY) || cs.maxHeight !== 'none' || cs.webkitLineClamp !== 'none' && cs.webkitLineClamp) {
        n.style.setProperty('overflow', 'visible', 'important');
        n.style.setProperty('max-height', 'none', 'important');
        n.style.setProperty('-webkit-line-clamp', 'unset', 'important');
        if (/(auto|scroll)/.test(cs.overflowY)) n.style.setProperty('height', 'auto', 'important');
      }
    });
    root.style.setProperty('padding-bottom', '24px', 'important');
    root.style.setProperty('height', 'auto', 'important');
    const descClone = root.querySelector('[' + DESC_MARK + ']');
    // Solo cabecera + descripción: fuera lo que va detrás («Acerca de la empresa», compromisos…).
    if (descClone) {
      for (let n = descClone; n && n !== root; n = n.parentElement) {
        while (n.nextElementSibling) n.nextElementSibling.remove();
      }
    }
    // Colores legibles en la cabecera: html2canvas no entiende algunos colores modernos de
    // LinkedIn (etiquetas «Híbrido», botones) y los pinta oscuros. Texto negro, sin fondos.
    // Los botones de solo icono (Guardar) muestran su nombre.
    Array.from(root.querySelectorAll('*')).forEach((n) => {
      if (descClone && (descClone === n || descClone.contains(n))) return;
      n.style.setProperty('background', 'transparent', 'important');
      n.style.setProperty('box-shadow', 'none', 'important');
      n.style.setProperty('color', n.closest('a') ? '#0a66c2' : '#1d1d1b', 'important');
      if (/^(BUTTON|A)$/.test(n.tagName) && !(n.textContent || '').trim() && n.getAttribute('aria-label')) {
        n.append(doc.createTextNode(n.getAttribute('aria-label').slice(0, 60)));
      }
    });
    root.style.setProperty('background', '#ffffff', 'important');
    Array.from(root.querySelectorAll('div, section, aside, li, p, span, a, button')).forEach((n) => {
      if (!n.isConnected || (descClone && (descClone.contains(n) || n.contains(descClone)))) return;
      const t = n.textContent || '';
      if (t.length < 600 && RE_UPSELL.test(t)) n.remove();
    });
    removePeople(root, descClone);
    root.querySelectorAll('img, picture, video, iframe, svg, canvas, [role="img"]').forEach((n) => {
      if (!(descClone && descClone.contains(n))) n.remove();
    });
    ['#' + BTN_ID, '#' + WRAP_ID, '#' + PANEL_ID, '#' + TOAST_ID, '#' + FAB_ID, '#' + NEWS_ID].forEach((s) => {
      const n = root.querySelector(s);
      if (n) n.remove();
    });
    // Avisos personalizados de LinkedIn: bloques pequeños que hablan de quien mira la oferta.
    // La descripción de la oferta no se toca nunca.
    Array.from(root.querySelectorAll('div, li, p, span, section, a, button')).forEach((n) => {
      if (!n.isConnected || n.closest('[' + DESC_MARK + ']') || n.querySelector('[' + DESC_MARK + ']')) return;
      const t = n.textContent || '';
      if (t.length < 200 && n.childElementCount <= 8 && RE_PERSONAL.test(t)) n.remove();
    });
    if (!names.length) return;
    const esc = names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = new RegExp(esc.join('|'), 'gi');
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((t) => { if (re.test(t.data)) { re.lastIndex = 0; t.data = t.data.replace(re, '[denunciante]'); } re.lastIndex = 0; });
  }

  function wrapLines(ctx, text, width) {
    const out = [];
    String(text).split('\n').forEach((para) => {
      let line = '';
      para.split(/(\s+)/).forEach((w) => {
        const tryLine = line + w;
        if (ctx.measureText(tryLine).width > width && line) { out.push(line.trimEnd()); line = w.trimStart(); }
        else line = tryLine;
      });
      // Palabras más largas que la línea (URL, user agent): se cortan.
      while (ctx.measureText(line).width > width && line.length > 10) {
        let n = line.length;
        while (n > 10 && ctx.measureText(line.slice(0, n)).width > width) n--;
        out.push(line.slice(0, n));
        line = line.slice(n);
      }
      out.push(line);
    });
    return out;
  }

  async function captureScreenshot(job) {
    if (typeof html2canvas !== 'function') return { err: 'html2canvas no cargado' };
    const pane = findJobPane();
    if (!pane) return { err: 'panel de la oferta no encontrado' };
    const names = reporterNames();
    const descEl = findDescriptionEl();
    if (descEl) descEl.setAttribute(DESC_MARK, '1');
    const w = Math.max(320, pane.scrollWidth || pane.offsetWidth || 0);
    // Altura real del contenido (el panel puede ser una caja con scroll) + margen,
    // para que la última línea no quede cortada.
    const hgt = Math.max(200, pane.scrollHeight || pane.offsetHeight || 0) + 32;
    let scale = Math.min(window.devicePixelRatio || 1, 2);
    while (scale > 0.5 && w * hgt * scale * scale > SHOT_MAX_PIXELS) scale -= 0.25;
    const shot = await html2canvas(pane, {
      scale,
      backgroundColor: '#ffffff',
      logging: false,
      useCORS: false,
      allowTaint: false,
      imageTimeout: 2000,
      windowWidth: document.documentElement.clientWidth,
      // Sin «height»: html2canvas mide la copia ya retocada (sin scroll ni lo que va tras la
      // descripción), así la imagen termina justo después del texto.
      windowHeight: Math.max(window.innerHeight, hgt + 200),
      ignoreElements: (el) => /^(IMG|PICTURE|VIDEO|IFRAME)$/.test(el.tagName) || el.id === BTN_ID || el.id === PANEL_ID || el.id === TOAST_ID || el.id === FAB_ID,
      onclone: (doc, el) => maskClone(doc, el, names),
    }).finally(() => { if (descEl) descEl.removeAttribute(DESC_MARK); });

    const now = new Date();
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone) || '';
    const textSha = await sha256Hex(job.description || '');
    const meta = {
      captured_client: now.toISOString(),
      tz,
      utc_offset_min: -now.getTimezoneOffset(),
      page_url: location.origin + location.pathname + (currentJobId() && !/\/jobs\/view\//.test(location.pathname) ? '?currentJobId=' + currentJobId() : ''),
      user_agent: navigator.userAgent.slice(0, 300),
      viewport: window.innerWidth + 'x' + window.innerHeight + '@' + (window.devicePixelRatio || 1),
      script: SCRIPT_VERSION,
      text_sha256: textSha,
    };
    const lines = [
      'Salario Claro · captura de la oferta en el momento de denunciarla',
      'Oferta: https://www.linkedin.com/jobs/view/' + job.id + '/   (página: ' + meta.page_url + ')',
      // Solo UTC: la hora local, la zona horaria, el navegador y la ventana dicen algo de quien
      // denuncia y la captura es pública; esos datos van aparte (meta) y se quedan en el Drive privado.
      'Fecha: ' + now.toISOString() + ' (UTC)',
      'Script: ' + (SCRIPT_VERSION || '?') + ' · Nombre de quien denuncia y fotos ocultos',
      'SHA-256 del texto de la oferta: ' + textSha,
    ];
    const pad = Math.round(12 * scale);
    const font = Math.round(12 * scale);
    const lh = Math.round(16 * scale);
    const m = document.createElement('canvas').getContext('2d');
    m.font = font + 'px monospace';
    const wrapped = [].concat(...lines.map((l) => wrapLines(m, l, shot.width - 2 * pad)));
    const footH = pad * 2 + wrapped.length * lh;
    const out = document.createElement('canvas');
    out.width = shot.width;
    out.height = shot.height + footH;
    const ctx = out.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(shot, 0, 0);
    ctx.fillStyle = '#f2f2f2';
    ctx.fillRect(0, shot.height, out.width, footH);
    ctx.fillStyle = '#c00000';
    ctx.fillRect(0, shot.height, out.width, Math.max(2, Math.round(2 * scale)));
    ctx.fillStyle = '#111111';
    ctx.font = font + 'px monospace';
    ctx.textBaseline = 'top';
    wrapped.forEach((l, i) => ctx.fillText(l, pad, shot.height + pad + i * lh));

    let q = 0.85;
    let url = out.toDataURL('image/jpeg', q);
    while (url.length > SHOT_MAX_B64 && q > 0.4) { q -= 0.15; url = out.toDataURL('image/jpeg', q); }
    if (url.length > SHOT_MAX_B64) return { err: 'captura demasiado grande' };
    const b64 = url.slice(url.indexOf(',') + 1);
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    meta.image_sha256 = await sha256Hex(bytes);
    meta.width = out.width;
    meta.height = out.height;
    meta.bytes = bytes.length;
    return { image: b64, meta };
  }

  // Vuelve a lo alto de la oferta: la página y todas las cajas con scroll que
  // contienen el panel (en la vista de resultados el panel se desplaza solo).
  async function scrollToJobTop() {
    try {
      const pane = findJobPane() || findDescriptionEl();
      for (let el = pane; el && el !== document.documentElement; el = el.parentElement) {
        if (el.scrollTop > 0) el.scrollTop = 0;
      }
      const se = document.scrollingElement || document.documentElement;
      if (se.scrollTop > 0) se.scrollTop = 0;
      window.scrollTo(0, 0);
      const title = findJobTitleEl();
      if (title && title.getBoundingClientRect().top < 0) title.scrollIntoView({ block: 'start' });
    } catch (e) { /* sigue igualmente */ }
    await sleep(600);
  }

  // ------------------------------ flusso completo ---------------------------
  async function runReport() {
    if (running) return;
    buildPanel();
    running = true;
    const btn = document.getElementById(BTN_ID);
    if (btn) syncBtnState(btn);
    let lastErr = null;
    try {
      const wait = rateLimitWait();
      if (wait) {
        setStatus(wait, 'err');
        return;
      }
      // Copia de la oferta antes de abrir el diálogo (el diálogo tapa la página).
      let snapshot = null;
      let shotErr = '';
      try {
        setStatus('Guardo una copia de la oferta para el archivo…');
        await nextPaint();
        snapshot = await captureJob();
      } catch (e) {
        console.warn('[DenunciaLinkedInES] copia de la oferta:', e);
      }
      if (snapshot) {
        try {
          setStatus('Hago la captura de pantalla de la oferta (como prueba). Puede tardar unos segundos y la página no responderá mientras tanto…');
          await nextPaint(); // html2canvas bloquea la página: antes tiene que verse el aviso
          const s = await captureScreenshot(snapshot);
          if (s.image) snapshot.shot = s; else shotErr = s.err || 'error';
        } catch (e) {
          shotErr = (e && e.message) || String(e);
          console.warn('[DenunciaLinkedInES] captura de pantalla:', e);
        }
      }
      // LinkedIn solo deja denunciar desde lo alto de la oferta (menú ⋯ de la
      // cabecera): tras copiar y fotografiar (que abre "… más"), se vuelve arriba.
      await scrollToJobTop();
      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        try {
          const warnings = [];
          await attemptReport(getCfg(), warnings, attempt);
          recordReport();
          const extra = warnings.length ? '\n' + warnings.join('\n') : '';
          const done = 'Hecho: formulario rellenado. Revisa los campos y pulsa tú "Enviar" — el script se detiene aquí.' + extra;
          setStatus(done, 'ok');
          if (!snapshot) {
            setStatus(done + '\nNo he podido copiar la oferta para el archivo (se copiará desde LinkedIn más tarde).', 'ok');
          } else {
            const shotNote = snapshot.shot ? ' (con captura de pantalla)' : ' (sin captura de pantalla: ' + shotErr + ')';
            sendArchive(snapshot).then((sent) => setStatus(done + (sent
              ? '\nCopia de la oferta guardada' + shotNote + ': se publicará en el archivo cuando LinkedIn confirme la denuncia.'
              : '\nLa copia de la oferta no se ha podido enviar; se reintentará sola.'), 'ok'));
          }
          return;
        } catch (err) {
          lastErr = err;
          console.warn('[DenunciaLinkedInES] intento ' + attempt + '/' + MAX_ATTEMPTS, err);
          if (attempt === MAX_ATTEMPTS) break;
          setStatus('Intento ' + attempt + '/' + MAX_ATTEMPTS + ' fallido (' +
            (err && err.message ? err.message : err) + '). Lo vuelvo a intentar…');
          await resetForRetry();
          await pause(1500, 3000);
        }
      }
      throw lastErr;
    } catch (err) {
      console.error('[DenunciaLinkedInES]', err);
      setStatus(
        'Se ha detenido tras ' + MAX_ATTEMPTS + ' intentos: ' + (err && err.message ? err.message : err) +
        '\nEl diálogo se queda como está: corrígelo a mano o vuelve a intentarlo (al reintentar, el script lo cierra y empieza de nuevo).',
        'err'
      );
    } finally {
      running = false;
      const b = document.getElementById(BTN_ID);
      if (b) syncBtnState(b);
    }
  }

  // Espera mínima (MIN_GAP_MS) entre un formulario y el siguiente. No hay tope por hora.
  function reportHistory() {
    const now = Date.now();
    let h = storeGet(STORE.history, []);
    if (!Array.isArray(h)) h = [];
    return h.filter((t) => typeof t === 'number' && now - t < MIN_GAP_MS);
  }
  function recordReport() {
    const h = reportHistory();
    h.push(Date.now());
    storeSet(STORE.history, h);
  }
  function rateLimitWait() {
    const h = reportHistory();
    const now = Date.now();
    const last = h.length ? Math.max.apply(null, h) : 0;
    if (last && now - last < MIN_GAP_MS) {
      const s = Math.ceil((MIN_GAP_MS - (now - last)) / 1000);
      return 'Espera ' + s + ' s antes de la siguiente denuncia (mejor ir con calma: lee la oferta primero).';
    }
    return '';
  }

  // Antes de reintentar: cierro el diálogo si quedó abierto y el menú ⋯ con Esc.
  async function resetForRetry() {
    try {
      if (findReportDialog()) {
        closeReportDialog();
        await waitFor(() => !findReportDialog(), 'cierre del diálogo abierto', 4000);
      }
    } catch (e) { /* el siguiente intento lo volverá a probar */ }
    try {
      const t = document.activeElement || document.body;
      const opts = { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true };
      t.dispatchEvent(new KeyboardEvent('keydown', opts));
      t.dispatchEvent(new KeyboardEvent('keyup', opts));
    } catch (e) { /* nada */ }
    await sleep(400);
  }

  async function attemptReport(cfg, warnings, attempt) {
    const tag = attempt > 1 ? '(intento ' + attempt + '/' + MAX_ATTEMPTS + ') ' : '';
    {
      // Se un tentativo precedente ha lasciato il dialog aperto, lo chiudo e riparto.
      if (findReportDialog()) {
        setStatus('Hay un diálogo abierto: lo cierro y empiezo de nuevo…');
        closeReportDialog();
        await waitFor(() => !findReportDialog(), 'cierre del diálogo abierto', 4000);
        await sleep(300);
      }

      let item = findMenuItem(document);
      if (!item) {
        setStatus(tag + '1/6 — Abro el menú ⋯ de la oferta…');
        const more = await waitFor(() => findMoreButton(), 'botón ⋯ (menú de acciones)');
        await pause(300, 800);
        clickEl(more);
        setStatus(tag + '2/6 — Selecciono "Denunciar empleo"…');
        item = await waitFor(
          () => findMenuItem(document),
          'opción "Denunciar empleo" en el menú'
        );
      } else {
        setStatus(tag + '2/6 — Selecciono "Denunciar empleo"…');
      }
      await pause(400, 1000);
      clickEl(item);

      setStatus(tag + '3/6 — Elijo "Contenido ilegal"…');
      let dialog = await waitFor(() => findReportDialog(), 'diálogo de denuncia');
      const pill = await waitFor(
        () => findByExactText(
          findReportDialog() || dialog,
          ['Contenido ilegal', 'Illegal content', 'Contenuto illegale'],
          'button, a, [role="button"], [role="radio"], label'
        ),
        'opción "Contenido ilegal"'
      );
      await pause(500, 1200);
      clickEl(pill);

      setStatus(tag + '4/6 — Pulso "Siguiente"…');
      const avanti = await waitFor(() => {
        const b = findByExactText(findReportDialog() || dialog, ['Siguiente', 'Continuar', 'Avanti', 'Continue', 'Next']);
        return b && !b.disabled && b.getAttribute('aria-disabled') !== 'true' ? b : null;
      }, 'botón "Siguiente" activo');
      await pause(400, 1000);
      clickEl(avanti);

      setStatus(tag + '5/6 — Relleno país, categoría, detalles y correo…');
      dialog = await waitFor(() => {
        const d = findReportDialog();
        return d && d.querySelector('select, [role="combobox"], textarea') ? d : null;
      }, 'formulario "Contenido ilegal" (segunda pantalla)', STEP_TIMEOUT + 3000);

      await pickDropdown(
        dialog,
        ['Dónde es ilegal', 'Dónde es ilícito', 'Selecciona un país', 'País', 'Where is it illegal', "Dov'è illegale"],
        0,
        ['España', 'Spain', 'Spagna'],
        'país',
        'select[aria-label*="ilegal" i], select[aria-label*="ilícito" i], select[aria-label*="país" i], select[aria-label*="illegale" i], select[aria-label*="illegal" i]'
      );
      await pickDropdown(
        dialog,
        ['Selecciona la categoría', 'Categoría', 'Select the category', 'Category', 'Seleziona la categoria di contenuti illegali', 'Categoria'],
        1,
        ['Otro', 'Otros', 'Other', 'Altro'],
        'categoría',
        'select[aria-label*="categoría" i], select[aria-label*="categoria" i], select[aria-label*="category" i]'
      );

      const ta =
        dialog.querySelector('textarea[aria-label*="otros detalles" i], textarea[aria-label*="más detalles" i], textarea[aria-label*="altri dettagli" i], textarea[aria-label*="other details" i]') ||
        findControlByLabel(dialog, ['Hay otros detalles', '¿Hay otros detalles', 'Otros detalles', 'Any other details', 'Ci sono altri dettagli'], 'textarea') ||
        dialog.querySelector('textarea');
      if (!ta) throw new Error('campo de texto de detalles no encontrado');
      await pause(400, 1000);
      await fillField(ta, cfg.message, 'detalles');

      const emailInput =
        dialog.querySelector('input[aria-label*="correo electrónico" i], input[aria-label*="Indirizzo email" i], input[aria-label*="email address" i], input[type="email"]') ||
        findControlByLabel(dialog, ['Correo electrónico', 'Dirección de correo', 'Email address', 'Indirizzo email'], 'input:not([type="checkbox"]):not([type="radio"])') ||
        Array.from(dialog.querySelectorAll('input')).find((i) =>
          /@/.test(i.getAttribute('placeholder') || '')
        ) ||
        null;
      if (emailInput) {
        await pause(300, 800);
        await fillField(emailInput, cfg.email, 'email');
        lockEmailField(emailInput);
      } else {
        warnings.push('campo de correo no encontrado en el formulario');
      }

      setStatus(tag + '6/6 — Marco la casilla de confirmación final…');
      await pause(400, 900);
      await checkConfirmation(dialog);
    }
  }

  // --------------------------------- avvio ----------------------------------
  // Su tutte le pagine LinkedIn lo script è caricato (SPA), ma pannello e
  // pulsante devono esistere solo sulle pagine /jobs/*.
  // ------------------------ aviso de versión nueva --------------------------
  // novedades.json (en la web del proyecto) lista las versiones con sus cambios.
  // Si hay alguna posterior a la instalada, se muestra un aviso con todo lo que
  // ha cambiado desde entonces y un enlace a la guía para actualizar.
  const NEWS_URL = 'https://developingprogress.github.io/salarios-es/novedades.json';
  const UPDATE_GUIDE_URL = 'https://developingprogress.github.io/salarios-es/#actualizar';
  const NEWS_EVERY_MS = 6 * 3600 * 1000;   // entre consultas
  const NEWS_RETRY_MS = 3600 * 1000;       // tras un error
  const NEWS_SNOOZE_MS = 24 * 3600 * 1000; // «Recordar mañana»

  function compareVersions(a, b) {
    const x = (String(a).match(/\d+/g) || []).map(Number);
    const y = (String(b).match(/\d+/g) || []).map(Number);
    for (let i = 0; i < Math.max(x.length, y.length); i++) {
      if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
    }
    return 0;
  }
  const shortVersion = (v) => String(v).replace(/-es\.\d+$/, '');

  function gmGetJson(url) {
    return new Promise((resolve, reject) => {
      const xhr = typeof GM_xmlhttpRequest === 'function' ? GM_xmlhttpRequest
        : (typeof GM === 'object' && GM && typeof GM.xmlHttpRequest === 'function' ? GM.xmlHttpRequest : null);
      if (!xhr) { reject(new Error('GM_xmlhttpRequest no disponible')); return; }
      xhr({
        method: 'GET',
        url,
        anonymous: true,
        timeout: 20000,
        onload: (r) => {
          if (r.status !== 200) { reject(new Error('respuesta ' + r.status)); return; }
          try { resolve(JSON.parse(r.responseText)); } catch (e) { reject(e); }
        },
        onerror: () => reject(new Error('error de red')),
        ontimeout: () => reject(new Error('tiempo agotado')),
      });
    });
  }

  let newsLoading = false;
  async function refreshNews() {
    if (newsLoading || !SCRIPT_VERSION) return;
    const saved = storeGet(STORE.news, null) || {};
    if (Date.now() < (saved.next || 0)) return;
    newsLoading = true;
    try {
      const data = await gmGetJson(NEWS_URL);
      const versions = (Array.isArray(data.versions) ? data.versions : [])
        .filter((v) => v && typeof v.version === 'string' && Array.isArray(v.changes))
        .map((v) => ({ version: v.version, changes: v.changes.map(String) }));
      storeSet(STORE.news, { next: Date.now() + NEWS_EVERY_MS, versions });
    } catch (e) {
      console.warn('[DenunciaLinkedInES] novedades: ' + e.message);
      storeSet(STORE.news, { next: Date.now() + NEWS_RETRY_MS, versions: saved.versions || [] });
    } finally {
      newsLoading = false;
    }
  }

  // Versiones posteriores a la instalada, de la más nueva a la más antigua.
  function pendingVersions() {
    const saved = storeGet(STORE.news, null) || {};
    if (!SCRIPT_VERSION || !Array.isArray(saved.versions)) return [];
    const list = saved.versions
      .filter((v) => compareVersions(v.version, SCRIPT_VERSION) > 0)
      .sort((a, b) => compareVersions(b.version, a.version));
    const snooze = storeGet(STORE.newsSnooze, null);
    // until = 0: no volver a avisar de esa versión (sí de las siguientes).
    if (list.length && snooze && compareVersions(list[0].version, snooze.version) <= 0 &&
      (!snooze.until || Date.now() < snooze.until)) return [];
    return list;
  }

  function buildNews(list) {
    const latest = list[0].version;
    const box = h('section', PANEL_STYLE + 'display:block;box-sizing:border-box;max-height:min(480px,65vh);');
    box.id = NEWS_ID;
    box.dataset.version = latest;
    box.setAttribute('aria-label', 'Nueva versión del script de denuncia');
    const ul = h('ul', 'margin:8px 0 0;padding-left:20px;list-style:disc;');
    list.forEach((v) => v.changes.forEach((c) => ul.append(h('li', 'margin:4px 0;list-style:disc;', c))));

    const row = h('div', 'display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center;');
    const how = h('a', BTN_STYLE + 'background:#0a66c2;color:#fff;border:1px solid #0a66c2;text-decoration:none;', 'Cómo actualizar');
    how.href = UPDATE_GUIDE_URL;
    how.target = '_blank';
    how.rel = 'noopener';
    const later = h('button', BTN_STYLE + 'background:#fff;color:#0a66c2;border:1px solid #0a66c2;', 'Recordar mañana');
    const skip = h('button', BTN_STYLE + 'background:none;color:rgba(0,0,0,.65);border:1px solid transparent;', 'Omitir esta versión');
    later.type = 'button';
    skip.type = 'button';
    const snooze = (until) => {
      storeSet(STORE.newsSnooze, { version: latest, until });
      box.remove();
    };
    how.addEventListener('click', () => snooze(Date.now() + NEWS_SNOOZE_MS));
    later.addEventListener('click', () => snooze(Date.now() + NEWS_SNOOZE_MS));
    skip.addEventListener('click', () => snooze(0));
    row.append(how, later, skip);

    box.append(
      h('h2', 'font-size:15px;margin:0;', 'Nueva versión del script: ' + shortVersion(latest)),
      h('div', NOTE_STYLE + 'margin-top:2px;', 'Tienes la ' + shortVersion(SCRIPT_VERSION) + '. Qué ha cambiado:'),
      ul, row
    );
    return box;
  }

  function syncNews() {
    refreshNews();
    const old = document.getElementById(NEWS_ID);
    const panel = document.getElementById(PANEL_ID);
    const panelOpen = Boolean(panel && panel.style.display !== 'none');
    // No tapa la configuración ni el formulario de denuncia.
    const list = !isJobsPage() || running || panelOpen || findReportDialog() ? [] : pendingVersions();
    if (!list.length) { if (old) old.remove(); return; }
    if (old && old.dataset.version === list[0].version) return;
    if (old) old.remove();
    document.body.appendChild(buildNews(list));
  }

  function syncUi() {
    try { syncNews(); } catch (e) { console.error('[DenunciaLinkedInES] novedades:', e); }
    if (!isJobsPage()) {
      const old = document.getElementById(BTN_ID);
      if (old) old.remove();
      const fab = document.getElementById(FAB_ID);
      if (fab) fab.style.display = 'none';
      const panel = document.getElementById(PANEL_ID);
      if (panel && panel.style.display !== 'none') {
        panel.style.display = 'none';
        panel.hidden = true;
      }
      return;
    }
    buildPanel(); // ricrea pannello e FAB se LinkedIn li ha rimossi
    const fab = document.getElementById(FAB_ID);
    if (fab) fab.style.display = '';
    try { injectButton(); } catch (e) { console.error('[DenunciaLinkedInES] inserción del botón:', e); }
  }

  function init() {
    ensureStyle();
    syncUi();
    setTimeout(() => { flushArchiveQueue().catch(() => {}); }, 5000);
    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand('Configurar denuncia en LinkedIn…', () => togglePanel());
    }
    // LinkedIn è una SPA: il pulsante va reinserito quando React ridisegna la
    // pagina o quando la navigazione interna porta a /jobs/*.
    let scheduled = false;
    const recheck = () => {
      if (scheduled) return;
      scheduled = true;
      setTimeout(() => {
        scheduled = false;
        ensureStyle();
        syncUi();
      }, 250);
    };
    new MutationObserver(recheck).observe(document.body, { childList: true, subtree: true });
    setInterval(() => {
      // Rete di sicurezza (non è il meccanismo principale: quello è il
      // MutationObserver): ricontrolla anche se il pulsante esiste, così
      // viene riposizionato se è rimasto in una riga vecchia; e su una
      // navigazione SPA porta a /jobs/* crea pannello e pulsante.
      syncUi();
    }, 3000);
    console.info('[DenunciaLinkedInES] activo en ' + window.location.pathname);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
