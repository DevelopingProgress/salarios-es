# Public list of reported jobs (Google Apps Script)

When someone presses LinkedIn's "Enviar denuncia" after the userscript filled the form,
the script sends the job link, title and company (nothing about the reporter) to a
Google Apps Script web app. The app stores each job once in a Google Sheet and counts
repeat reports. `denunciadas.html` reads the list from the same web app.

Why not the salarios@proton.me inbox: Proton Mail has no public API, and email
forwarding needs a paid plan.

## Setup (once, about 5 minutes)

1. Create a new Google Sheet (any name). Menu **Extensions → Apps Script**.
2. Replace the contents of `Code.gs` with [`Code.gs`](Code.gs) from this folder and save.
3. **Deploy → New deployment → Select type: Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy, allow the permissions, copy the **Web app URL** (ends in `/exec`).
4. Paste that URL into:
   - `LOG_ENDPOINT` in `linkedin-denunciar-oferta-es.user.js`
   - `ENDPOINT` in `denunciadas.html`
5. Bump `@version` in the userscript and ask people to update it.

Test: open the `/exec` URL in a browser, you should see `{"updated":…,"total":0,"jobs":[]}`.

## Moderation

To remove a job from the list, delete its row in the sheet. Only URLs of the form
`https://www.linkedin.com/jobs/view/<id>/` are accepted, the same job is never added twice,
and at most 300 new jobs per hour are accepted.
After editing `Code.gs`, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.
