# Log

- 2026-12-13: Reel "Nobody came to help me" gebaut (Klon-Effekt, 3 Versionen von mir), noch nicht gepostet.
- 2026-12-13: Reel 1 auf v3 umgebaut (ohne Klon, scharfer Text).
- 2026-12-13: Reel 1 Power-Version mit Stimme Harry v4 fertig (Ein Schnitt pro geschrienem Wort).
- 2026-12-13: Instagram API verbunden (@schaubep, über graph.facebook.com, System-User-Token). Lesen klappt, Posting-Limit 100/Tag.
- 2026-12-13: Posting eingerichtet (scripts/posten.py, Upload-Test ok, nichts veröffentlicht).
- 2026-12-13: Neuer Token (System-User „Claude“) mit Statistik-Rechten. Statistiken + Vorbild-Analyse + Upload getestet ✅.
  Erste Zahlen (3 letzte Reels, alle 13.12.): Reichweite 1.150 / 1.021 / 1.131, Aufrufe 1.404 / 1.382 / 1.316,
  Ø Wiedergabe 4,7 s / 4,2 s / 7,1 s, Speicherungen 6 / 1 / 0, Shares 1 / 0 / 6, Likes 90 / 34 / 18, Kommentare 0 / 20 / 0.
- 2026-12-13: Klarstellung: Vorbilder für @schaubep nur aus Gym/Laufen/Sport. @hintergedanke1 gehört zum KI-Projekt (@nochmal.nachdenken), nicht hierher.
- 2026-12-13: Audit aller 12 Reels per API (stil/analysen/2026-12-13-audit-eigene-reels.md).

## 2026-12-14
- Person: Lauf-Content bekommt eigenen Stil (Strava-Motion-Vorbild), nicht den Gym-Stil. In voice.md getrennt.
- Unslop + Agent-Reach installiert (stil/setup-3d.md).
- Lauf-Reel v1 gebaut (reels/src/LaufReel.tsx, Daten aus GPX in src/lauf1Data.json): 24 s, Route-Animation, km-Splits (6:09 → 4:04, Negative Split), 2 Clips, Foto, Stats-Karte. Standard-Entscheidungen ohne Antwort der Person: Rot, englische Slogans, keine Stimme (Musik in Instagram). Route ohne Karte, Start/Ende je 300 m abgeschnitten (Privatsphäre). Noch nicht gepostet.
- 15-Repos-Reel: Video-Plugins + Skills installiert (stil/setup-3d.md).

## 2026-12-14 Sound fürs Lauf-Reel
earshot (Leonxlnx, MIT) + sfxwright (m4bwav) installiert. 7 Effekte in reels/public/sfx/, Zeitplan in reels/public/sfx/events.txt (19 Ereignisse).
lauf-ostsee-v2-sfx.mp4 = v1-Bild unverändert + Effekte, -15.8 LUFS. Keine Musik (Song fügt die Person in der App hinzu). NICHT gepostet.
