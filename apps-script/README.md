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
