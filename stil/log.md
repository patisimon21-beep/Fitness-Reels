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

## 2026-12-14 – Halbmarathon-Reels (Europalauf, 09.08.2026, 21,2 km, 1:55:17, 5:26 /km, Ø-Puls 147) – NICHT gepostet
Quellcode: reels/src/HmPop.tsx, HmStyles.tsx, HmStyles2.tsx (Videos/Medien nicht im Git; Originale hat die Person auf dem Handy).
Stile (bewusst alle verschieden, weil die Abonnenten sonst denselben Rotton/Schnitt sehen):
- HmPop: Blau + Neongelb, Riesen-Text HINTER den Läufern (Freisteller), RGB-Glitch, Zoom-Punch, Konfetti, Stats-Poster.
- HmFilm: ruhig, warm, Kino-Balken, Cinzel, Filmkorn. Person: "Film v1" gefiel als Grafik-Richtung -> mehr Cinematic = HmCin.
- HmZine: Papier-Collage, Stop-Motion 10 fps, Schwarz/Gelb. Person: "cool geschnitten, aber muss noch mehr" -> HmZine2.
- HmHud: Lauf-Computer, Cyan/Grün, Live-Daten aus der GPX.
- Runde 2: HmZine2 (10 Seiten, Clips als Polaroids, Marker-Route, Laufband), HmCin (Zeitlupe, Kapitel I-III, Untertitel, Teal/Orange), HmCineZine (Kino-Look + Papier-Streifen hinter den Läufern).
Feedback der Person: Zine v1 Sekunde 8 zeigte nur Beine (p1-Foto, Läufer klein) -> p1 NICHT mehr als Hauptmotiv. Bessere Finisher-Fotos: p3 (Medaillen-Porträt, beide lachen) und p4 (beide mit Medaille, Ganzkörper).
Regeln: keine Musik einbrennen (Person fügt in Instagram hinzu, oder eigene generierte Musik – Higgsfield/Artlist verbunden, noch nicht genutzt); Julie weder nennen noch taggen, vor dem Posten ihr OK; p5/p6/p7 nicht nutzen (Fremde); Caption englisch, Job A (ig-caption).
Offen: Person wählt Favoriten, dann Caption + erster Kommentar; Posten nur nach ausdrücklichem OK für @schaubep.

- 2026-12-14: Ruflo 3.88.0 global per npm installiert (nach Paket-Scan). Noch nicht eingerichtet (`ruflo init` nicht gelaufen). Details in stil/setup-3d.md.

- 2026-12-14: Ruflo im Repo fitness-reels eingerichtet (nur Laufzeit-Konfiguration, ohne Plugins und ohne globale Änderungen). Plugins bewusst aus, bis sie gescannt sind. Details in stil/setup-3d.md.
