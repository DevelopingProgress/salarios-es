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
