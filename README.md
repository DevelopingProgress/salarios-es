# LinkedIn: denunciar ofertas sin salario (España)

Spanish adaptation of [raizer88/fai-impazzire-hr](https://github.com/raizer88/fai-impazzire-hr) (MIT licence, see LICENSE).
A Tampermonkey userscript: on a LinkedIn job page it adds a blue **⚑ Denunciar (auto)** button next to Apply/Save.
One click opens "Report this job", picks **Illegal content**, sets Country = **Spain**, Category = **Other**,
pastes the message below, adds your email if set, and ticks only the final "accurate and complete" box.
**It never submits.** You check the form and press Submit yourself.

## What changed from the Italian original

- Country: España / Spain instead of Italia.
- Default message (Spanish), based on Real Decreto-ley 39/2026 (in force since 19 November 2026):

  > Esta oferta de empleo no indica la retribución inicial del puesto. Desde el 19 de noviembre de 2026, el Real Decreto-ley 39/2026, de 17 de noviembre, que transpone la Directiva (UE) 2023/970 sobre transparencia retributiva, obliga a que las ofertas de empleo incluyan la retribución inicial del puesto (artículo 5, letra g, de la Ley 3/2023, de 28 de febrero, de Empleo).

  You can edit it in the **⚙ Config. denuncia** panel (bottom left on job pages).
- Panel, button and status messages in Spanish.
- Recognises LinkedIn's interface in Spanish and English (Italian kept as a fallback).
- No auto-update link, so Tampermonkey won't swap it back for the Italian version.

## Install

1. Install Tampermonkey ([Chrome](https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo), [Firefox](https://addons.mozilla.org/en-US/firefox/addon/tampermonkey/)).
2. Tampermonkey Dashboard → **+** (new script) → delete the template, paste the whole content of `linkedin-denunciar-oferta-es.user.js`, save with Ctrl+S / Cmd+S.
3. On Chrome, if nothing appears: chrome://extensions → Tampermonkey → Details → turn on **Allow user scripts**.
4. If you also installed the Italian script, disable it.

## Caveat

The Spanish-language LinkedIn labels (e.g. "Denunciar empleo", "Contenido ilegal", "Siguiente") are best guesses and
have not been tested live (the original was checked against LinkedIn in Italian). If a step stops, the toast says
which one and the form stays open for you to finish by hand.
