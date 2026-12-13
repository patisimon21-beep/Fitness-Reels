#!/usr/bin/env python3
"""Reel zu Instagram hochladen (und nur mit --veroeffentlichen auch posten).
Nutzung:
  python3 scripts/posten.py video.mp4 caption.txt                 -> nur hochladen + pruefen (NICHT sichtbar)
  python3 scripts/posten.py video.mp4 caption.txt --veroeffentlichen   -> wirklich posten (nur nach OK der Person!)
Optionen: --konto <IG-ID> (Standard @schaubep), --cover-sek 1.5, --nicht-im-feed
Token: Network secrets fuer graph.facebook.com + rupload.facebook.com (Proxy haengt ihn an)."""
import argparse, json, os, sys, time, urllib.parse, urllib.request

API = 'https://graph.facebook.com/v23.0'
ap = argparse.ArgumentParser()
ap.add_argument('video'); ap.add_argument('caption')
ap.add_argument('--konto', default='17841421648524379')  # @schaubep
ap.add_argument('--cover-sek', type=float, default=None)
ap.add_argument('--nicht-im-feed', action='store_true')
ap.add_argument('--veroeffentlichen', action='store_true')
a = ap.parse_args()

def req(url, data=None, headers=None, raw=None):
    body = raw if raw is not None else (urllib.parse.urlencode(data).encode() if data else None)
    headers = dict(headers or {})
    if os.environ.get('INSTAGRAM_TOKEN'):  # auf dem Mac; in der Cloud haengt der Proxy den Token an
        headers['Authorization'] = 'OAuth ' + os.environ['INSTAGRAM_TOKEN']
    r = urllib.request.Request(url, data=body, headers=headers, method='POST' if body is not None else 'GET')
    try:
        return json.load(urllib.request.urlopen(r, timeout=600))
    except urllib.error.HTTPError as e:
        sys.exit(f'Fehler {e.code}: {e.read().decode()[:600]}')

caption = open(a.caption, encoding='utf-8').read().strip()
params = {'media_type': 'REELS', 'upload_type': 'resumable', 'caption': caption,
          'share_to_feed': 'false' if a.nicht_im_feed else 'true'}
if a.cover_sek is not None: params['thumb_offset'] = str(int(a.cover_sek * 1000))
c = req(f"{API}/{a.konto}/media", params); cid = c['id']; print('Container:', cid)
size = os.path.getsize(a.video)
u = req(c['uri'], raw=open(a.video, 'rb').read(), headers={'offset': '0', 'file_size': str(size)})
print('Upload:', u.get('message', u))
for _ in range(90):
    s = req(f"{API}/{cid}?fields=status_code,status")
    if s.get('status_code') != 'IN_PROGRESS': break
    time.sleep(5)
print('Status:', s.get('status_code'), '-', s.get('status'))
if s.get('status_code') != 'FINISHED': sys.exit('Nicht bereit – nichts veroeffentlicht.')
if not a.veroeffentlichen:
    print('Fertig hochgeladen, NICHT veroeffentlicht (verfaellt nach 24 h). Zum Posten mit --veroeffentlichen erneut starten.'); sys.exit()
p = req(f"{API}/{a.konto}/media_publish", {'creation_id': cid}); print('VEROEFFENTLICHT, Media-ID:', p.get('id'))
m = req(f"{API}/{p['id']}?fields=permalink"); print('Link:', m.get('permalink'))
