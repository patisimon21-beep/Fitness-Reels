# Fitness-Reels – Anleitung für Claude

Instagram-Kanal über Sport, Gym, Laufen und Fitness. Sprache: Deutsch, locker mit "du".
Die Person ist kein Entwickler: kurz und einfach erklären, keine Fachbegriffe ohne Erklärung.

## Gedächtnis: immer zuerst lesen
- `stil/voice.md` – Sprechstil, Zielgruppe, Themen, No-Gos. Gilt für jedes Skript und jede Caption.
- `stil/analysen/` – je eine Datei pro analysiertem Video (eigene Reels und Vorbilder).
- `stil/log.md` – was schon gemacht/gepostet wurde.

Die ig-Skills suchen ihre Dateien unter `~/.claude/instagram/`. Diese Sitzung legt dort Links an
(siehe unten). Lies und schreibe trotzdem immer die Dateien in `stil/`.

## Alles Neue sofort speichern
Nach jeder neuen Erkenntnis über den Stil, jeder Video-Analyse, jedem fertigen Skript oder Plan:
1. In die passende Datei unter `stil/` (oder `skripte/`, `plaene/`) schreiben.
2. Sofort committen und auf `main` pushen (`git push origin HEAD:main`). Nicht nachfragen –
   die Person hat das ausdrücklich so gewünscht.
Videodateien selbst nicht committen (zu groß), nur die Analyse als Text.

## Video-Analyse (eigene Reels oder Vorbilder)
Für jedes hochgeladene Video eine Datei `stil/analysen/JJJJ-MM-TT-kurzname.md` mit:
Quelle (eigenes / Vorbild), Transkript (Whisper: `scripts/untertitel.py`), Hook, Aufbau und Länge,
Schnitt-Tempo, Untertitel-Stil (Schrift, Farbe, Position), Musik/Ton, Call-to-Action,
und was davon übernommen werden soll. Erkenntnisse danach in `stil/voice.md` einarbeiten.
Fremde Videos nur zur Analyse, nie Material daraus in eigene Reels übernehmen.

## Sitzungsstart
Wenn `~/.claude/instagram` noch nicht auf `stil/` zeigt:
`mkdir -p ~/.claude && ln -sfn "$PWD/stil" ~/.claude/instagram`
Werkzeuge (Remotion, HyperFrames, Whisper, rembg, yt-dlp, FFmpeg) installiert das Setup-Skript der Umgebung.
Remotion rendern mit `--browser-executable=/opt/pw-browsers/chromium`.

## Musik
Keine unlizenzierte Musik ins Video einbrennen. Auf den Takt des Songs schneiden und Video ohne
(oder mit Platzhalter-)Ton liefern; den Song fügt die Person in Instagram über die Musikbibliothek hinzu.

## Plugins (Entscheidung 2026-12-13)
Installiert: claude-code-setup (offiziell, `.claude/settings.json`).
Bewusst NICHT installiert: Task Observer (zu aufwendig, Gedächtnis läuft über `stil/`),
claude-mem (Cloud-Sitzung löscht seine Datenbank), Headroom und OmniRoute (nur lokal möglich,
OmniRoute schickt Daten an Dritte). Nicht erneut vorschlagen, außer die Person fragt.

## Instagram API (verbunden 2026-12-13)
- Konto @schaubep, Instagram-Konto-ID `17841421648524379`.
- Zugang über **graph.facebook.com** (System-User-Token „Claude“ aus dem Business-Manager, läuft nie ab,
  Rechte inkl. instagram_manage_insights + pages_read_engagement;
  liegt als Network secret in der Umgebung; Header Authorization: Bearer – nie selbst einfügen).
  graph.instagram.com funktioniert mit diesem Token NICHT.
- Lesen: `curl -s "https://graph.facebook.com/v23.0/17841421648524379?fields=username,followers_count,media_count"`,
  Beiträge: `.../17841421648524379/media?fields=id,media_type,timestamp,like_count,comments_count,permalink`.
- Posten: `python3 scripts/posten.py video.mp4 caption.txt` lädt nur hoch (unsichtbar, verfällt 24 h);
  erst mit `--veroeffentlichen` wird gepostet – NUR nach ausdrücklichem OK der Person (Video + Caption vorher zeigen).
  Upload-Server rupload.facebook.com hat denselben Token (Network secret). Test-Upload am 2026-12-13: FINISHED.
- Statistiken pro Reel: `curl -s ".../<media-id>/insights?metric=reach,views,saved,shares,likes,comments,total_interactions,ig_reels_avg_watch_time"`
  (avg_watch_time in ms). Nach jedem Post auswerten und Erkenntnisse in stil/ eintragen.
- Vorbilder/fremde Profi-Accounts: `curl -sg ".../17841421648524379?fields=business_discovery.username(NAME){followers_count,media_count,media.limit(20){like_count,comments_count,timestamp,permalink,caption}}"`
  (curl -g wegen der Klammern!).
- Zweites Konto @nochmal.nachdenken (17841451255756474) gehört zum Projekt ki-videos – Fitness-Reels nie dorthin posten.
- Limit 100 Posts/Tag. Musik kann per API nicht hinzugefügt werden → wenn Musik gewünscht, in der App posten.
