# Automatic list of reported jobs (Gmail + Google Apps Script)

LinkedIn emails a confirmation for every report ("Report Illegal Content [Case: …]")
to the address the userscript puts in the form (`salarios.es.rangos@gmail.com`). This Apps Script reads those emails in
Gmail every 15 minutes and updates `data/denunciadas.json` in this repository.
The "Ofertas denunciadas" tab of `index.html` shows that file. Only reports LinkedIn confirmed are listed, only for
Spain, and only emails from `@cs.linkedin.com` count.

It also follows every report (LinkedIn case) to the end. For each job, `reports` in
`data/denunciadas.json` lists the case number, report date, status (`recibida`, `respondida`,
`resuelta`), decision (`retirada` = job removed, `rechazada` = report rejected), decision date and
appeal. `data/casos/<case>.json` holds the whole correspondence for `caso.html`, with personal data
removed: the member's name (from "estaba dirigido a …" / "intended for …", greetings and mail
headers), email addresses other than the project's, phone numbers, links other than LinkedIn job
URLs (help-centre links can carry session tokens), quoted earlier mails and the legal footer.
The decision is read from keywords in LinkedIn's replies (Spanish and English); a reply that
matches none shows as "LinkedIn ha respondido", and so does a case update that LinkedIn sends without
any reply text (open the case in LinkedIn's Help Center to see what changed). Everything is written in one commit per run.

A report can list several ads ("Content URLs"). Each one gets its own entry with the same case and
status; `main` in its report is the id of the first ad. Reports filed for "European Union" are
included when their text says the ad is aimed at Spain.

## Setup (once)

1. **GitHub token.** github.com → Settings → Developer settings → Personal access tokens →
   **Fine-grained tokens** → Generate. Repository access: *Only select repositories* →
   `salarios-es`. Permissions: **Contents: Read and write**. Copy the token.
2. **Script.** Signed in to salarios.es.rangos@gmail.com, open
   [script.google.com](https://script.google.com) → **New project**. Replace `Code.gs` with
   [`Code.gs`](Code.gs) from this folder and save.
3. **Properties.** Project Settings (gear icon) → **Script properties** → add:
   - `GITHUB_TOKEN` = the token
   - `GITHUB_REPO` = `developingprogress/salarios-es`
   - `GITHUB_BRANCH` = the branch GitHub Pages publishes
4. **Start.** In the editor pick the function `setup` and press **Run**. Allow the
   permissions (Gmail, external requests, triggers). It imports what is already in the
   inbox and then runs every 15 minutes.

Logs: **Executions** in the left menu. Each run that finds something new makes one commit.
The first run reads every LinkedIn conversation in the inbox; later runs read the last 3 days,
which also catches new replies in old cases. To read everything again, delete the script property
`casos_backfill_v2`. To remove a job from the list, delete it from `data/denunciadas.json` and its
case files from `data/casos/`.

## Contador de «¡Me uno!»

The welcome screen has a **¡Me uno!** button. Each click is sent once per browser, with a random
id the browser generates (no IP, no name, no third-party cookies), to this script, which writes it
to a Google Sheet called *Salario Claro – ¡Me uno!* in the Drive of the account that runs the
script. The page shows the number of people who joined next to the button. That sheet is also
where you can see the clicks with their dates.

1. Paste the new `Code.gs` and save.
2. In the editor pick the function **`setupMeUno`** and press **Run**. Allow the new permission
   (Google Sheets). This is required: the web app runs with *your* permissions, and Google only
   asks for a new one when you run a function in the editor. The log shows the sheet's link.
   If Project Settings → "Show appsscript.json" is on and that file lists `oauthScopes`, add
   `https://www.googleapis.com/auth/spreadsheets` to that list first.
3. **Deploy → New deployment** → type **Web app** → *Execute as*: **Me** → *Who has access*:
   **Anyone** → Deploy. Allow the new permission (Google Sheets). Copy the **Web app URL**
   (`https://script.google.com/macros/s/…/exec`).
4. Put that URL in [`stats-config.js`](../stats-config.js) (`window.STATS_URL = '…'`) and commit.
   Until then the button works but nothing is counted.

When you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the
URL stays the same.

## Archivo de las ofertas

Each reported job ad gets a saved copy in `data/archivo/<job id>.json` (title, company, location,
the salary LinkedIn showed, if any, and the full description), so the evidence stays even if the
company or LinkedIn deletes the ad. `archivo.html?id=<job id>` shows it, and both list pages link
to it as **Archivo** / **Archive**. There are two sources:

- **The userscript (2.4.0+)**: when it fills in the report form it copies the ad as the reporter
  sees it and sends it to this web app (`doPost`, `ev: 'archive'`). Nothing about the reporter is
  sent. The copy waits in the sheet tab **archivo** of the *Salario Claro – ¡Me uno!* spreadsheet
  and is published only when LinkedIn confirms by email a report of that ad made between 10 minutes
  before and 2 days after the copy arrived; the case number is stored with it. Copies without a
  confirmed report are deleted after 3 days. The first published copy is kept.
- **LinkedIn's public page**: if no copy came from the userscript, the first availability check
  (see above) saves the public version of the ad instead. A later userscript copy only replaces it
  if it was made earlier.

After pasting the new `Code.gs`: **Deploy → Manage deployments → Edit → New version**, so the
web app accepts the copies at the same URL. No new permissions are needed. Old reports get a copy
from LinkedIn over the next day, for ads that are still online.

### Salario añadido después de la denuncia

Each time the script reads an ad to see whether it is still live, it compares it with the archived
copy (no extra requests to LinkedIn). If the copy had no pay and the ad now states one, in LinkedIn's
salary field or in the description, the job gets `pay_added: { at, where, text }` in
`data/denunciadas.json` and the new version is saved as `data/archivo/<job id>-con-salario.json`.
The copy made for the report is never changed, and the votes still judge that copy: the report was
right when it was made. The lists show a badge and a filter; `archivo.html` shows both versions.

It stays silent when in doubt: amounts already present in the copy, bonuses, training budgets, pay
for other countries, and the salary field of closed ads don't count. If the copy came from the
userscript, a salary field only counts when an earlier reading of LinkedIn's page had none. Ads
without an archived copy can't be compared. `at` is when it was detected, not when the company made
the edit. Rules: `newPayInText_` and `checkPayAdded_`, tested in `scripts/salario-anadido.test.mjs`.

To turn it on, paste the new `Code.gs` and save. No new permissions or deployment are needed.

### Capturas de pantalla (userscript 2.5.0+)

With each copy the userscript also sends a JPEG of the job ad panel (header and full
description) with a footer that states the job URL, capture time (UTC and local, with time zone),
browser, window size, script version and the SHA-256 of the ad text. Before drawing it hides
photos, LinkedIn's personalised notices (connections, Premium, "your profile") and the reporter's
name as shown in LinkedIn's top bar. The ad description itself is never altered.

The image is stored in the Drive folder *Salario Claro – capturas de ofertas (privado)* of this
account, named `<job id>_caso-<case>_<time>.jpg` once LinkedIn confirms the report
(`<job id>_pendiente_…` until then; unconfirmed ones go to the trash after 3 days and are never
published). Each file's Drive description holds its metadata, including the full user agent, time zone and window size (these are no longer drawn in the footer and never published).

Once the report is confirmed, the **original JPEG is published** byte for byte in
`data/archivo/<job id>.jpg`, and `data/archivo/<id>.json` records `screenshot.sha256` and
`screenshot.file`. `archivo.html` shows it with a download link, so anyone can check
`sha256sum <file>.jpg` against the published value. Captures confirmed before this existed are
published from Drive a few per run (`backfillShotFiles_`, matched by file name and SHA-256); if no
matching file is found the job gets `archive.file_missing` and is not searched again.

Setup once: paste the new `Code.gs`, pick the function **`setupCapturas`** and press **Run**, and
allow Google Drive (if `appsscript.json` lists `oauthScopes`, add
`https://www.googleapis.com/auth/drive` first). Then **Deploy → Manage deployments → Edit → New
version**. Without the Drive permission the text copy still works; the screenshot is skipped and
the reason is stored in the sheet as `shot_err`.

### Sin personas en las capturas publicadas

Only captures made with userscript **2.8.3 or later** are published (`SHOT_PUBLIC_MIN` in
`Code.gs`, read from the Drive file's metadata). From that version the capture removes, outside the
ad description, the "People you can reach out to" / "Meet the hiring team" blocks, the reporter's
network, any block with a profile link (`/in/…`) or a connection degree (`· 2nd`), and every icon or
photo. Older captures stay in the private Drive folder: the 90 that had been published were removed
from the site (`screenshot.withdrawn: true` in their JSON, SHA-256 kept). They are still in the git
history of this repository.

### Capturas antiguas editadas

Las 90 capturas hechas antes de la versión 2.8.3 se publicaron de nuevo el 2026-12-28. En 33 se taparon a mano (con OCR y revisión) los bloques con personas, o en una de ellas los datos técnicos del navegador, y se publican como `data/archivo/<id>-editada.jpg`; su JSON lleva `screenshot.edited` con el SHA-256 de la versión editada, mientras que `screenshot.sha256` sigue siendo el del original, que se queda en privado en Drive. Las otras 57 no mostraban a nadie y se publican tal cual.
