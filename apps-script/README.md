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
matches none shows as "LinkedIn ha respondido". Everything is written in one commit per run.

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
`casos_backfill_v1`. To remove a job from the list, delete it from `data/denunciadas.json` and its
case files from `data/casos/`.

## Estadísticas de la web (visitas y «¡Me uno!»)

The same script also counts visits and clicks on **¡Me uno!**. Each browser sends at most one
"visit" a day and one "join", with a random id the browser generates (no IP, no name, no
third-party cookies; nothing is sent if the browser has Global Privacy Control / Do Not Track).
Rows go to a Google Sheet called *Salario Claro – estadísticas*, created on the first visit in
the Drive of the account that runs the script.

1. Paste the new `Code.gs` and save.
2. **Script properties** → add `STATS_KEY` = a long random password (only you know it).
3. **Deploy → New deployment** → type **Web app** → *Execute as*: **Me** → *Who has access*:
   **Anyone** → Deploy. Allow the new permission (Google Sheets). Copy the **Web app URL**
   (`https://script.google.com/macros/s/…/exec`).
4. Put that URL in [`stats-config.js`](../stats-config.js) (`window.STATS_URL = '…'`) and commit.
   Until then nothing is counted.
5. Open `https://developingprogress.github.io/salarios-es/estadisticas.html#k=<STATS_KEY>`.
   The key stays in that browser, so next time `estadisticas.html` is enough. Without the key
   the page and the URL show nothing.

The page shows: unique visitors (total), visitors per day (last 30 days, 7- and 30-day average),
how many came back on 2+ days and on 4+ days ("regular") in the last 30 days, and how many
pressed ¡Me uno!. When you change `Code.gs` later, use **Deploy → Manage deployments → Edit →
New version** so the URL stays the same.
