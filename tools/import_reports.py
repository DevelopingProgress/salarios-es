#!/usr/bin/env python3
"""Import LinkedIn report confirmations (exported from Proton Mail) into data/denunciadas.json.

Usage:
    python3 tools/import_reports.py <export folder | .eml | .zip> [...] [--no-fetch]

Reads every .eml file (folders are searched recursively, .zip files are opened),
keeps only mails from @cs.linkedin.com with subject "Report Illegal Content [Case: ...]"
whose country is Spain, and merges them into data/denunciadas.json.
Each job appears once; every new case number adds one report. Running it again
on the same export changes nothing. No data about the reporter is stored.

Without --no-fetch, the job title and company are read from LinkedIn's public
job page for new jobs (best effort; left empty if LinkedIn blocks it).
"""
import email
import hashlib
import email.policy
import html
import json
import os
import re
import sys
import time
import urllib.request
import zipfile
from datetime import datetime, timezone
from email.utils import parseaddr, parsedate_to_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data', 'denunciadas.json')
COUNTRY = 'spain'
JOB_URL = re.compile(r'https://(?:[a-z]{2,3}\.|www\.)?linkedin\.com/jobs/view/(\d{6,20})/?')


def iter_eml(paths):
    for p in paths:
        if os.path.isdir(p):
            for d, _, files in os.walk(p):
                for f in sorted(files):
                    yield from iter_eml([os.path.join(d, f)])
        elif p.lower().endswith('.zip'):
            with zipfile.ZipFile(p) as z:
                for n in z.namelist():
                    if n.lower().endswith('.eml'):
                        yield n, z.read(n)
        elif p.lower().endswith('.eml'):
            with open(p, 'rb') as fh:
                yield p, fh.read()


def body_text(msg):
    plain = msg.get_body(preferencelist=('plain',))
    if plain is not None:
        return plain.get_content()
    part = msg.get_body(preferencelist=('html',))
    if part is None:
        return ''
    t = re.sub(r'(?is)<(script|style).*?</\1>', ' ', part.get_content())
    t = re.sub(r'(?i)<br\s*/?>|</(p|div|tr|li)>', '\n', t)
    t = re.sub(r'(?i)<a [^>]*href="([^"]+)"[^>]*>', r' \1 ', t)
    return html.unescape(re.sub(r'<[^>]+>', ' ', t))


def parse(raw):
    msg = email.message_from_bytes(raw, policy=email.policy.default)
    sender = parseaddr(str(msg.get('From', '')))[1].lower()
    subject = str(msg.get('Subject', ''))
    if not sender.endswith('@cs.linkedin.com') or 'report illegal content' not in subject.lower():
        return None
    text = body_text(msg)
    m = re.search(r'URL of the content:\s*(\S+)', text, re.I)
    job = JOB_URL.match(m.group(1)) if m else None
    if not job:
        return None
    c = re.search(r'Where is this illegal\?*:\s*([^\n]+)', text, re.I)
    country = c.group(1).strip().lower() if c else ''
    case = re.search(r'Case:\s*([\d-]+)', subject, re.I)
    try:
        when = parsedate_to_datetime(msg['Date']).astimezone(timezone.utc)
    except Exception:
        when = datetime.now(timezone.utc)
    return {
        'id': job.group(1),
        'country': country,
        'case': case.group(1) if case else '',
        'when': when.strftime('%Y-%m-%dT%H:%M:%SZ'),
    }


def fetch_info(job_id):
    req = urllib.request.Request(
        'https://www.linkedin.com/jobs/view/%s/' % job_id,
        headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'es-ES,es;q=0.9'},
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            page = r.read().decode('utf-8', 'replace')
    except Exception:
        return '', ''

    def grab(pattern):
        m = re.search(pattern, page, re.S)
        return ' '.join(html.unescape(re.sub(r'<[^>]+>', ' ', m.group(1))).split())[:200] if m else ''

    return (grab(r'<h1[^>]*top-card-layout__title[^>]*>(.*?)</h1>'),
            grab(r'topcard__org-name-link[^>]*>(.*?)</a>'))


def main(argv):
    fetch = '--no-fetch' not in argv
    paths = [a for a in argv if a != '--no-fetch']
    if not paths:
        print(__doc__)
        return 2

    data = {'jobs': []}
    if os.path.exists(DATA):
        with open(DATA, encoding='utf-8') as fh:
            data = json.load(fh)
    jobs = {j['id']: j for j in data.get('jobs', [])}

    seen = ignored = new_reports = 0
    new_jobs = []
    for _name, raw in iter_eml(paths):
        r = parse(raw)
        if not r:
            continue
        seen += 1
        if r['country'] and r['country'] != COUNTRY:
            ignored += 1
            continue
        j = jobs.get(r['id'])
        if j is None:
            j = jobs[r['id']] = {
                'id': r['id'], 'url': 'https://www.linkedin.com/jobs/view/%s/' % r['id'],
                'title': '', 'company': '', 'first': r['when'], 'last': r['when'], 'count': 0, 'cases': [],
            }
            new_jobs.append(j)
        # Case numbers are stored hashed so the public file doesn't list them.
        key = hashlib.sha256((r['case'] or ('no-case-' + r['when'])).encode()).hexdigest()[:16]
        if key in j['cases']:
            continue
        j['cases'].append(key)
        j['count'] = len(j['cases'])
        j['first'] = min(j['first'], r['when'])
        j['last'] = max(j['last'], r['when'])
        new_reports += 1

    if fetch:
        for j in new_jobs:
            if not j['title']:
                j['title'], j['company'] = fetch_info(j['id'])
                time.sleep(1)

    out = sorted(jobs.values(), key=lambda j: j['last'], reverse=True)
    os.makedirs(os.path.dirname(DATA), exist_ok=True)
    with open(DATA, 'w', encoding='utf-8') as fh:
        json.dump({'updated': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
                   'total': len(out), 'jobs': out}, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print('Mails from LinkedIn: %d (other country: %d). New reports: %d. New jobs: %d. Total jobs: %d.'
          % (seen, ignored, new_reports, len(new_jobs), len(out)))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
