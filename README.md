# Fitness-Reels

Werkzeuge und Vorlagen für Instagram-Reels rund um Sport, Gym, Laufen und Fitness.

## Inhalt
- `reels/` – Remotion-Projekt (1080×1920, 30 fps). Vorlage in `reels/src/Reel.tsx`.
- `scripts/untertitel.py` – deutsche Untertitel (.srt) mit Whisper.
- `scripts/hochformat.sh` – Video mit FFmpeg auf 9:16 zuschneiden.

## Benutzen
```bash
cd reels && npm install
npm run render            # -> reels/out/reel.mp4
npm run studio            # Vorschau im Browser
python3 ../scripts/untertitel.py mein-video.mp4
../scripts/hochformat.sh input.mp4 output.mp4
```

Fertige Reels über die Meta Business Suite auf Instagram posten.
Videodateien werden nicht ins Repo geladen (siehe `.gitignore`).

## Instagram-Skills
In `.claude/skills/` liegen die Skills aus
[instagram-agent-skill](https://github.com/Jakeschincariol/instagram-agent-skill) (MIT-Lizenz),
z. B. `/ig-reel`, `/ig-caption`, `/ig-plan`, `/ig-human`. Sie schreiben nur, posten nichts.
Vorlage für deine Stimme: `.claude/voice-vorlage.md`.
