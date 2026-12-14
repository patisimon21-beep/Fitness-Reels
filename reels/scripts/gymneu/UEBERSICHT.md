# Gym Neu: drei Reels (Übersicht)

Quelle: Dropbox `/Gym/Svea/Gym Neu` (24 Dateien). Die Originale wurden nur gelesen, nichts verändert oder gelöscht.

## Duplikate
- Keine Datei ist byte-identisch (Dropbox-Content-Hash verglichen).
- `video-output-…-1.MOV`: bereits geschnittene Kopie aus Teilen von IMG_1918, 1911, 1913 und 1917 (Bildvergleich: 81 von 82 Frames stammen aus IMG_1918). Ausgeschlossen.
- `IMG_2027.MOV` (9,5 s) ist ein Ausschnitt von `IMG_2027 (1).MOV` (18 s), 19 von 19 Frames gleich. Nur die längere Datei wird verwendet.
- Übrig: 22 eindeutige Quellen. Die ähnlichen Gruppen (Laufband, Sitz-Rücken) sind verschiedene Aufnahmen.

## Reels (je 1080×1920, 30 fps, unter 15 s, ohne Text)
| Reel | Länge | Quellen | Effekte |
|---|---|---|---|
| Reel_01 | 14,5 s | IMG_1911, IMG_1913 (Freistellung), IMG_1909 (Hintergrund: leere Halle), IMG_1917, IMG_1957 | Hook, Freistellung mit Slide-Übergang, Zoom, harter Schnitt |
| Reel_02 | 13,5 s | IMG_1910, IMG_1959, IMG_1979, IMG_1980, IMG_2027 (1) | Speed-Ramp am Start (2×, dann Echtzeit), Zoom-Übergänge, Slide |
| Reel_03 | 14,5 s | IMG_1950, IMG_1951, IMG_1952, IMG_1954 | Harte Schnitte im Bewegungsrhythmus (Match Cuts), Überblendung |

Jeder Clip kommt nur in einem Reel vor (siehe `manifest.json`, geprüft mit `check_manifest.py`).

## Ton
Musik: bisheriger Track `reels/public/hm/musik.mp3` (Higgsfield, 120 BPM, freigegeben, Lizenz noch ungeprüft). Ab Sekunde 10 des Tracks, damit der Drop bei etwa 6 s im Video liegt, mit Ausblendung. Dazu die selbst erzeugten Soundeffekte (Impact am Start, Whoosh je Übergang). Die Musik ist für alle drei Reels gleich.

## Freistellung
MediaPipe-Segmentierung (Modell `selfie_multiclass_256x256`), zeitlich geglättet und leicht weichgezeichnet. Getestet an IMG_1913 (gut), IMG_1957 (brauchbar), IMG_1949 (Person am Bildrand, schlecht; nicht verwendet).

## Neu gebaut
- `build_gymneu.py`: normalisiert, schneidet, freistellt, überblendet, mischt den Ton, muxt. Medien liegen außerhalb des Repos (`GYMNEU_WORK`).
- Videos liegen nicht im Repo.

## Installationen (für die Einrichtung)
- `apt-get install -y libegl1 libgles2 libgl1` (MediaPipe braucht libEGL)
- `pip install mediapipe` (Version 1.4.0)
- Modell laden: `https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite`
- Noch offen: Cloud-Setup-Skript und `mac-setup/setup-mac.sh` sind noch nicht ergänzt.

## Offen
- Dropbox: Ordner `/Gym/Svea/Gym Neu – Fertige Reels` ist angelegt, aber leer. Der Dropbox-Connector kann keine Dateien hochladen (put_file ist in dieser Umgebung nicht verfügbar).
- Musik: Lizenz des Higgsfield-Tracks ist noch nicht geprüft. Für eigene Tracks bräuchte es Freigabe und Credits.
- Personen im Material: Der Mann in den Clips ist nicht eindeutig der Nutzer. Vor einer Veröffentlichung klären.
- Nichts gepostet.
