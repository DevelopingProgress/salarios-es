# Automatic list of reported jobs (Gmail + Google Apps Script)

LinkedIn emails a confirmation for every report ("Report Illegal Content [Case: …]")
to the address the userscript puts in the form (`salarios.es.rangos@gmail.com`). This Apps Script reads those emails in
Gmail every 15 minutes and updates `data/denunciadas.json` in this repository.
`denunciadas.html` shows that file. Only reports LinkedIn confirmed are listed, only for
Spain, and only emails from `@cs.linkedin.com` count. Case numbers are stored hashed.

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

Logs: **Executions** in the left menu. Each run that finds new reports makes one commit.
To remove a job from the list, delete it from `data/denunciadas.json` (processed emails get
the Gmail label `salarios-importado` and are not read again).

## Older reports in Proton Mail

Reports sent to the old Proton address can be added by hand with
[`tools/import_reports.py`](../tools/import_reports.py), which writes the same file:

1. Download the [Proton Mail Export Tool](https://proton.me/support/proton-mail-export-tool)
   (free), log in, choose **Backup**.
2. `python3 tools/import_reports.py <export folder>` then commit `data/denunciadas.json`.

Running it again on the same export adds nothing, so overlapping exports are fine.
