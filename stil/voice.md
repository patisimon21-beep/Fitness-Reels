# Mein Stil

Noch auszufüllen – wird aus Antworten und analysierten Reels ergänzt.

## Themen
Instagram: @schaubep – Running & Gym, Road to Ultramarathon (Details: stil/profil.md). Reel-Texte auf Englisch.
Sport, Gym, Laufen, Fitness

## Zielgruppe
?

## Wie ich rede / Was funktioniert (eigene Erfahrung)
- **Videos mit einer tiefen Message kommen am besten an.** Training ist die Bühne,
  die Message (Disziplin, Durchhalten, Schmerz, Hoffnung, allein grinden) ist der Inhalt.
- **Fesselnder Text** ist Pflicht – jedes Wort muss sitzen.
- **Ab Sekunde 0 muss alles passen: Hook, Musik und Text gleichzeitig.**
  Kein Intro, kein leerer Anfang, Musik startet im ersten Frame, erstes Wort im ersten Frame.

## Was ich nie sage / nie mache
?

## ZWEI getrennte Stile: Gym ≠ Laufen (Wunsch der Person, 2026-12-14)
Vor jedem Reel klären: Gym- oder Lauf-Reel? Die Stile NICHT mischen.

### Lauf-Stil (Vorbild: stil/analysen/2026-12-14-vorbild-strava-motion.md)
- Clean, modern, "Tech"-Motion-Graphic statt düster/grungy. Daten im Mittelpunkt:
  echte Route (GPX) als leuchtende Linie, Punkt läuft sie ab, km/Pace/Zeit zählen hoch, Karten mit Stats.
- Schwarz + EINE Akzentfarbe (Rot) mit Glow, Partikel, ständige sanfte Bewegung, Übergänge über Formen
  (Kreis wächst zur Vollfläche, Linie wird Logo) statt harter Beat-Cuts.
- Moderne Sans-Serif (klar, fett), Zwei-Wort-Slogans mit einem roten Wort ("Go **further**.", "Personal **best**.").
  KEIN Cinzel/Lyric-Look, keine Gym-Glitches, kein Klon-Effekt.
- Eigene Lauf-Clips kurz dazwischen. Optional fertige Animation am Laptop/Handy abfilmen ("echt"-Effekt).
- Keine fremden Markenlogos (kein Strava-Logo).

### Gym-Stil (alles darunter gilt NUR für Gym-Reels)
- Dunkle, entsättigte Gym-Ästhetik, viel Kontrast, eine Akzentfarbe (z. B. Rot).
- Schnitte auf den Beat, 0,5–1 s pro Shot; Musik statt Sprache möglich.
- Lieblingseffekte: Klon-Effekt (mehrere Ichs, Stativ!), Text hinter der Person,
  weiße Silhouetten-Flash, Glitch, Zoom-Übergang, Stack-Übergang über Gewichtsstapel.
- Text: große fette Schrift, Ein-Wort-Hooks ("DISCIPLINE") oder Listen ("3 X für Y").
- Kinetic Typography: Text Wort für Wort auf Gesang/Beat, gestapelt, wechselnde Größen,
  neben der Person platziert.
- Zwei Edit-Modi: (a) schneller Beat-Edit mit Effekten, (b) ruhiger emotionaler Edit mit
  langen Shots, Breitbild-Balken und Lyric-Text.
- Lyric-Text Variante 2: ein Wort mittig, Serif-Großbuchstaben, Schlüsselwörter rot,
  am Ende Font-Zerfall (Glitch/handschriftlich).
- Outro mit Instagram-Logo + Handle.

## Bewährte Bausteine
- Klon-Reel: 3 Versionen von mir (müde / zweifelnd / zieht durch) als Bild für innere Stimmen –
  passt perfekt zur Message. Klon-Skript: `scripts/klon.py` (Stativ, Kamera darf sich nicht bewegen).
- Text-Look: Keywords Anton rot (#e0182d) groß, Rest Cinzel weiß, Wörter ploppen nacheinander auf.
- Klon-Effekt immer mit KI-Masken (Standard in scripts/klon.py): sonst werden Beine/Arme an der Trennlinie abgeschnitten.
- Feedback Reel 1: Text muss gestochen scharf sein (Remotion immer mit `--image-format=png --crf=12`,
  kein weicher breiter Glow). Effekte nur, wenn sie wirklich sauber aussehen – sonst weglassen.
  Querformat-Clips mit schwarzen Balken wirken schwach; lieber Vollbild 9:16.
- Stimme: ElevenLabs (Key in Umgebung Default, Header xi-api-key, Gratis-Tarif 10.000 Zeichen/Monat). Kokoro klang zu sehr nach KI.
  Einstellungen: eleven_multilingual_v2, stability 0.35, style 0.55, Pausen mit <break time="0.7s"/>.
- Power/Anschrei-Stimme: Modell eleven_v3 (oder eleven_v4), stability 0.0, style 0.8, Regieanweisungen im Text:
  [intense] ... [shouting] SO I STOPPED WAITING! [angry] ... – Großbuchstaben + Ausrufezeichen für Schreien. Kein <break>-Tag in v3.

## Erkenntnisse aus eigenen Zahlen (Audit 13.12.2026, siehe stil/analysen/2026-12-13-audit-eigene-reels.md)
- Reichweite kommt zu 98 % von Fremden – das klappt. Schwachstelle: nur ~5 % der Profilbesucher folgen.
- Speicherungen/Shares bringen den Durchbruch (Hit 08.12.: 96× gespeichert, 12k Aufrufe) – Kommentare von Freunden nicht.
- Ein Reel pro Tag, nie mehrere direkt nacheinander.
- Generische Frage-Reels („What are your goals?“) floppen (21 % halten die ersten 3 s).

## Halbmarathon/Lauf-Reels: Stil-Regeln (2026-12-14)
Nicht zweimal denselben Look hintereinander (Rotton, Schnitt). Mehr Action: Schnitt auf Beats, Effekte, großer Text hinter den Läufern, Stop-Motion/Papier-Collage, Kino-Look mit Kapiteln. Nahe Ausschnitte statt Fernaufnahmen; Gesichter sichtbar (nie nur Beine). Fotos aus Originalqualität (720p-Clips werden beim Zoomen weich).
