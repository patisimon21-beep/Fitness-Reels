#!/usr/bin/env bash
# Rendert eine Remotion-Komposition als Einzelbilder, prueft jedes Bild auf Renderfehler
# (Kachelmuster/Aussetzer), rendert kaputte Bilder neu und baut dann das MP4 mit Ton.
# Nutzung (aus reels/):  ../scripts/render_sauber.sh <Komposition> <ausgabe.mp4> [gl=swangle]
set -euo pipefail
COMP=$1; OUT=$2; GL=${3:-swangle}
HERE=$(cd "$(dirname "$0")" && pwd)
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
R="npx remotion"; B="--browser-executable=/opt/pw-browsers/chromium --gl=$GL --log=error"
echo "1/4 Einzelbilder rendern …"
$R render src/index.ts "$COMP" "$TMP/f" --sequence --image-format=png --concurrency=1 $B
N=$(ls "$TMP/f" | sed -n 1p | sed -E 's/.*-([0-9]+)\.png/\1/' | wc -c); N=$((N-1))
for runde in 1 2 3 4; do
  BAD=$(python3 "$HERE/bildcheck.py" "$TMP/f")
  [ -z "$BAD" ] && { echo "2/4 Alle Bilder sauber."; break; }
  echo "2/4 Runde $runde: kaputte Bilder $BAD → neu rendern"
  for i in $BAD; do
    f=$(ls "$TMP/f" | sed -n "$((i+1))p")
    $R still src/index.ts "$COMP" "$TMP/f/$f" --frame="$i" --image-format=png $B
  done
done
[ -n "$(python3 "$HERE/bildcheck.py" "$TMP/f")" ] && echo "WARNUNG: Bilder bleiben auffaellig (vermutlich gewollter Blitz): $(python3 "$HERE/bildcheck.py" "$TMP/f")"
echo "3/4 Ton rendern …"
$R render src/index.ts "$COMP" "$TMP/ton.wav" --codec=wav $B
echo "4/4 Video bauen …"
FIRST=$(ls "$TMP/f" | sed -n 1p); PAT=$(echo "$FIRST" | sed -E "s/[0-9]+\.png$/%0${#N}d.png/")
PAT=$(echo "$FIRST" | sed -E 's/([0-9]+)\.png$//')
DIG=$(echo "$FIRST" | sed -E 's/.*-([0-9]+)\.png$/\1/'); DIG=${#DIG}
ffmpeg -y -loglevel error -framerate 30 -start_number 0 -i "$TMP/f/${PAT}%0${DIG}d.png" -i "$TMP/ton.wav" \
  -c:v libx264 -preset slow -crf 12 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 320k -movflags +faststart -shortest "$OUT"
echo "Fertig: $OUT"
